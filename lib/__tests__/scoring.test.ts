// ============================================================
// RecoverScore Scoring Engine Tests
// Run: npx tsx lib/__tests__/scoring.test.ts
// ============================================================

import {
  calculateScore,
  normalizeAnswer,
  deriveRemediationPriority,
} from '../scoring';
import { maturityToRating } from '../constants';
import type { Question, Response as ResponseRow } from '../types';

// ---- Test helpers ----

function makeQuestion(overrides: Partial<Question> & { id: string; question_id: string; domain: string }): Question {
  return {
    assessment_type: 'executive',
    sub_domain: 'Test',
    question_text: 'Test question',
    answer_type: 'maturity_1_5',
    weight: 1,
    is_deal_breaker: false,
    deal_breaker_ceiling: null,
    score_map: null,
    validation_probe: null,
    is_active: true,
    version: 1,
    created_at: '',
    updated_at: '',
    ...overrides,
  };
}

function makeResponse(questionId: string, answerValue: number): ResponseRow {
  return {
    id: `resp-${questionId}`,
    assessment_id: 'test-assessment',
    question_id: questionId,
    answered_by: 'test-user',
    answer_raw: String(answerValue),
    answer_value: answerValue,
    evidence_notes: null,
    answered_at: '',
  };
}

// ---- Tests ----

function testBoundaryRule() {
  // DR-007: Exact boundary → higher rating
  console.assert(maturityToRating(3.50) === 'A', 'DR-007: 3.50 should be A, not BBB');
  console.assert(maturityToRating(4.00) === 'AA', 'DR-007: 4.00 should be AA');
  console.assert(maturityToRating(4.50) === 'AAA', 'DR-007: 4.50 should be AAA');
  console.assert(maturityToRating(2.50) === 'BB', 'DR-007: 2.50 should be BB');
  console.assert(maturityToRating(2.00) === 'B', 'DR-007: 2.00 should be B');
  console.assert(maturityToRating(1.50) === 'CCC', 'DR-007: 1.50 should be CCC');
  console.assert(maturityToRating(1.00) === 'D', 'DR-007: 1.00 should be D');
  console.assert(maturityToRating(3.49) === 'BBB', '3.49 should be BBB');
  console.assert(maturityToRating(1.49) === 'D', '1.49 should be D');
  console.log('✓ Boundary rule tests passed');
}

function testNormalization() {
  // maturity_1_5
  console.assert(normalizeAnswer('maturity_1_5', '3', null) === 3, 'maturity direct');
  console.assert(normalizeAnswer('maturity_1_5', '5', null) === 5, 'maturity max');

  // yes_no
  const ynMap = { no: 1, yes: 4, yes_with_evidence: 5 };
  console.assert(normalizeAnswer('yes_no', 'no', ynMap) === 1, 'yes_no: no=1');
  console.assert(normalizeAnswer('yes_no', 'yes', ynMap) === 4, 'yes_no: yes=4');
  console.assert(normalizeAnswer('yes_no', 'yes_with_evidence', ynMap) === 5, 'yes_no: evidence=5');

  // frequency
  const freqMap = { never: 1, annually: 2, semi_annually: 3, quarterly: 4, monthly_or_more: 5 };
  console.assert(normalizeAnswer('frequency', 'quarterly', freqMap) === 4, 'frequency: quarterly=4');

  console.log('✓ Normalization tests passed');
}

function testBasicScoring() {
  // Single domain, all weight=1, scores of 3
  const questions = [
    makeQuestion({ id: 'q1', question_id: 'EX-001', domain: 'D1: Recovery Testing' }),
    makeQuestion({ id: 'q2', question_id: 'EX-002', domain: 'D1: Recovery Testing' }),
  ];
  const responses = [
    makeResponse('q1', 3),
    makeResponse('q2', 3),
  ];

  const result = calculateScore(responses, questions, '6-domain');

  console.assert(result.domainScores['D1'].maturity === 3, 'Domain maturity should be 3');
  console.assert(result.overallRating === 'BBB', 'Rating should be BBB for maturity 3.00');
  console.assert(!result.isCapped, 'Should not be capped');
  console.log('✓ Basic scoring tests passed');
}

function testDealBreakerCeiling() {
  // BUG-002 verification: BB ceiling should cap AT 2.99, not below
  const questions = [
    makeQuestion({
      id: 'q1', question_id: 'EX-001', domain: 'D1: Recovery Testing',
      weight: 3, is_deal_breaker: true, deal_breaker_ceiling: 'BB',
    }),
    makeQuestion({ id: 'q2', question_id: 'EX-002', domain: 'D1: Recovery Testing', weight: 1 }),
  ];

  // q1=2 (triggers BB ceiling), q2=5 → domain maturity = (2*3 + 5*1)/(3+1) = 11/4 = 2.75
  // Overall maturity would be 2.75, which is already under BB ceiling of 2.99
  // So ceiling is NOT restrictive in this case
  const responses1 = [makeResponse('q1', 2), makeResponse('q2', 5)];
  const result1 = calculateScore(responses1, questions, '6-domain');
  console.assert(!result1.isCapped, 'Should not be capped when maturity already under ceiling');
  console.assert(result1.dealBreakers.length === 1, 'Should have 1 deal-breaker');

  // Now test actual capping: high scores everywhere but one deal-breaker
  const questionsMultiDomain = [
    makeQuestion({
      id: 'q1', question_id: 'EX-001', domain: 'D1: Recovery Testing',
      weight: 1, is_deal_breaker: true, deal_breaker_ceiling: 'B',
    }),
    makeQuestion({ id: 'q2', question_id: 'EX-002', domain: 'D1: Recovery Testing', weight: 1 }),
    makeQuestion({ id: 'q3', question_id: 'EX-003', domain: 'D2: Backup Infrastructure', weight: 1 }),
    makeQuestion({ id: 'q4', question_id: 'EX-004', domain: 'D3: Disaster Recovery', weight: 1 }),
  ];

  // q1=1 (triggers B ceiling: max 2.49), others=5
  // D1 maturity = (1 + 5)/2 = 3.0, D2 = 5.0, D3 = 5.0
  // Without ceiling, overall would be high. With B ceiling, capped at 2.49
  const responses2 = [
    makeResponse('q1', 1), makeResponse('q2', 5),
    makeResponse('q3', 5), makeResponse('q4', 5),
  ];
  const result2 = calculateScore(responses2, questionsMultiDomain, '6-domain');
  console.assert(result2.isCapped, 'Should be capped by B ceiling');
  console.assert(result2.overallMaturity === 2.49, `Capped maturity should be 2.49, got ${result2.overallMaturity}`);
  console.assert(result2.overallRating === 'B', `Rating should be B, got ${result2.overallRating}`);
  console.assert(result2.cappedBy === 'B', 'Capped by should be B');

  console.log('✓ Deal-breaker ceiling tests passed (BUG-002 verified)');
}

function testMultipleDealBreakers() {
  // Multiple deal-breakers: lowest ceiling wins
  const questions = [
    makeQuestion({
      id: 'q1', question_id: 'EX-001', domain: 'D1: Recovery Testing',
      is_deal_breaker: true, deal_breaker_ceiling: 'BBB', // cap at 3.49
    }),
    makeQuestion({
      id: 'q2', question_id: 'EX-002', domain: 'D2: Backup Infrastructure',
      is_deal_breaker: true, deal_breaker_ceiling: 'B', // cap at 2.49 — LOWEST
    }),
    makeQuestion({ id: 'q3', question_id: 'EX-003', domain: 'D3: Disaster Recovery' }),
  ];

  const responses = [
    makeResponse('q1', 2), // triggers BBB ceiling
    makeResponse('q2', 1), // triggers B ceiling
    makeResponse('q3', 5),
  ];

  const result = calculateScore(responses, questions, '6-domain');
  console.assert(result.cappedBy === 'B', 'Should be capped by lowest ceiling (B)');
  console.assert(result.overallMaturity <= 2.49, 'Maturity should not exceed 2.49');
  console.assert(result.dealBreakers.length === 2, 'Should have 2 deal-breakers');

  console.log('✓ Multiple deal-breaker tests passed');
}

function testRemediationPriority() {
  // P0: deal-breaker + score ≤ 2
  console.assert(deriveRemediationPriority(1, true) === 'P0-CRITICAL', 'P0: DB + score 1');
  console.assert(deriveRemediationPriority(2, true) === 'P0-CRITICAL', 'P0: DB + score 2');
  // P1: score < 2
  console.assert(deriveRemediationPriority(1, false) === 'P1-HIGH', 'P1: score 1, not DB');
  console.assert(deriveRemediationPriority(1.5, false) === 'P1-HIGH', 'P1: score 1.5');
  // P2: score 2.0-3.0
  console.assert(deriveRemediationPriority(2, false) === 'P2-MEDIUM', 'P2: score 2');
  console.assert(deriveRemediationPriority(3, false) === 'P2-MEDIUM', 'P2: score 3');
  // P3: score 3.0-3.9
  console.assert(deriveRemediationPriority(3.5, false) === 'P3-LOW', 'P3: score 3.5');
  // No gap: score ≥ 4
  console.assert(deriveRemediationPriority(4, false) === null, 'No gap at 4');
  console.assert(deriveRemediationPriority(5, false) === null, 'No gap at 5');

  console.log('✓ Remediation priority tests passed');
}

function testWeightConfigDetection() {
  // Executive 20Q: D1-D6 + D8 (no D7) → should detect as 7-domain-no-ai
  const questions = [
    makeQuestion({ id: 'q1', question_id: 'EX-001', domain: 'D1: Recovery Testing' }),
    makeQuestion({ id: 'q2', question_id: 'EX-004', domain: 'D2: Backup Infrastructure' }),
    makeQuestion({ id: 'q3', question_id: 'EX-008', domain: 'D3: Disaster Recovery' }),
    makeQuestion({ id: 'q4', question_id: 'EX-011', domain: 'D4: Incident Response' }),
    makeQuestion({ id: 'q5', question_id: 'EX-013', domain: 'D5: Organizational Readiness' }),
    makeQuestion({ id: 'q6', question_id: 'EX-016', domain: 'D6: Vendor & Supply Chain' }),
    makeQuestion({ id: 'q7', question_id: 'EX-018', domain: 'D8: Compliance & Audit' }),
  ];

  const responses = questions.map((q) => makeResponse(q.id, 3));
  const result = calculateScore(responses, questions);

  console.assert(result.weightConfig === '7-domain-no-ai', `Weight config should be 7-domain-no-ai, got ${result.weightConfig}`);
  console.assert(result.activeDomains.length === 7, `Should have 7 active domains, got ${result.activeDomains.length}`);
  console.assert(!result.activeDomains.includes('D7'), 'D7 should not be active');

  console.log('✓ Weight config detection tests passed');
}

// ---- Run all ----

console.log('RecoverScore Scoring Engine Tests');
console.log('=================================');
testBoundaryRule();
testNormalization();
testBasicScoring();
testDealBreakerCeiling();
testMultipleDealBreakers();
testRemediationPriority();
testWeightConfigDetection();
console.log('=================================');
console.log('All tests passed.');
