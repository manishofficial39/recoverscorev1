// ============================================================
// RecoverScore Scoring Engine
// 8-step algorithm from CORE CONTEXT
// BUG-002 FIX: Ceiling uses MAX maturity (cap AT grade, not below)
// ============================================================

import type {
  ScoreResult,
  Question,
  Response as ResponseRow,
  DealBreakerCeiling,
  DealBreakerRecord,
  DomainScore,
  WeightConfig,
} from './types';

import {
  WEIGHT_CONFIGS,
  CEILING_MAX_MATURITY,
  DEAL_BREAKER_THRESHOLD,
  maturityToRating,
  extractDomainKey,
  GAP_THRESHOLD,
} from './constants';

// ---- Step 2: Normalize ----

/**
 * Normalize a raw answer to 1-5 numeric scale.
 * maturity_1_5: direct numeric value.
 * All other types: lookup in question's score_map.
 */
export function normalizeAnswer(
  answerType: string,
  answerRaw: string,
  scoreMap: Record<string, number> | null
): number {
  if (answerType === 'maturity_1_5') {
    const val = parseFloat(answerRaw);
    if (isNaN(val) || val < 1 || val > 5) {
      throw new Error(`Invalid maturity_1_5 value: ${answerRaw}`);
    }
    return val;
  }

  if (!scoreMap) {
    throw new Error(`Non-maturity question missing score_map. answer_type=${answerType}`);
  }

  const score = scoreMap[answerRaw];
  if (score === undefined) {
    throw new Error(`Unknown answer value "${answerRaw}" for answer_type=${answerType}`);
  }

  return score;
}

// ---- Main scoring function ----

/**
 * Calculate score from assessment responses.
 *
 * Step 1: Load all responses for the assessment
 * Step 2: Normalize each answer to 1-5 scale using score_map
 * Step 3: Group normalized scores by domain
 * Step 4: For each domain: weighted_maturity = Σ(answer_value × question_weight) / Σ(question_weight)
 * Step 5: Identify active domains (domains with ≥1 answered question)
 * Step 6: Rebalance domain weights: domain_weight = original_weight / Σ(active_domain_weights)
 * Step 7: Calculate overall maturity: Σ(domain_maturity × rebalanced_weight)
 * Step 8: Apply deal-breaker ceilings (CORRECTED: max_maturity approach)
 */
export function calculateScore(
  responses: ResponseRow[],
  questions: Question[],
  weightConfigOverride?: WeightConfig
): ScoreResult {
  // Build question lookup by UUID
  const questionMap = new Map<string, Question>();
  for (const q of questions) {
    questionMap.set(q.id, q);
  }

  // ---- Steps 2 & 3: Normalize and group by domain ----

  interface DomainAccumulator {
    weightedSum: number;
    totalWeight: number;
    questionCount: number;
  }

  const domainAccumulators = new Map<string, DomainAccumulator>();
  const dealBreakers: DealBreakerRecord[] = [];

  for (const response of responses) {
    const question = questionMap.get(response.question_id);
    if (!question) continue;

    const domainKey = extractDomainKey(question.domain);

    // answer_value is pre-normalized at insert time (stored as NUMERIC(3,1))
    const normalizedValue = Number(response.answer_value);

    // Accumulate for domain
    if (!domainAccumulators.has(domainKey)) {
      domainAccumulators.set(domainKey, {
        weightedSum: 0,
        totalWeight: 0,
        questionCount: 0,
      });
    }

    const acc = domainAccumulators.get(domainKey)!;
    acc.weightedSum += normalizedValue * question.weight;
    acc.totalWeight += question.weight;
    acc.questionCount += 1;

    // Collect deal-breakers for Step 8
    if (
      question.is_deal_breaker &&
      question.deal_breaker_ceiling &&
      normalizedValue <= DEAL_BREAKER_THRESHOLD
    ) {
      dealBreakers.push({
        question_id: question.question_id,
        sub_domain: question.sub_domain,
        value: normalizedValue,
        ceiling: question.deal_breaker_ceiling as DealBreakerCeiling,
      });
    }
  }

  // ---- Step 4: Calculate per-domain maturity ----

  const domainScores: Record<string, DomainScore> = {};

  for (const [domainKey, acc] of domainAccumulators) {
    const maturity =
      acc.totalWeight > 0
        ? Math.round((acc.weightedSum / acc.totalWeight) * 100) / 100
        : 0;

    domainScores[domainKey] = {
      maturity,
      weight: 0, // assigned in Step 6
      question_count: acc.questionCount,
    };
  }

  // ---- Step 5: Active domains ----

  const activeDomains = Array.from(domainAccumulators.keys()).sort();

  // ---- Step 6: Weight config + rebalance ----

  const weightConfig = weightConfigOverride || detectWeightConfig(activeDomains);
  const baseWeights = WEIGHT_CONFIGS[weightConfig];

  let activeWeightSum = 0;
  for (const domain of activeDomains) {
    activeWeightSum += baseWeights[domain] || 0;
  }

  for (const domain of activeDomains) {
    const originalWeight = baseWeights[domain] || 0;
    const rebalancedWeight =
      activeWeightSum > 0
        ? Math.round((originalWeight / activeWeightSum) * 10000) / 10000
        : 0;

    if (domainScores[domain]) {
      domainScores[domain].weight = rebalancedWeight;
    }
  }

  // ---- Step 7: Overall maturity ----

  let overallMaturity = 0;
  for (const domain of activeDomains) {
    const ds = domainScores[domain];
    if (ds) {
      overallMaturity += ds.maturity * ds.weight;
    }
  }
  overallMaturity = Math.round(overallMaturity * 100) / 100;

  const preCapRating = maturityToRating(overallMaturity);

  // ---- Step 8: Deal-breaker ceiling application ----
  // BUG-002 FIX: MAX maturity approach.
  //   BB  → max 2.99 (cannot exceed BB rating)
  //   B   → max 2.49 (cannot exceed B rating)
  //   BBB → max 3.49 (cannot exceed BBB rating)
  //   A   → max 3.99 (cannot exceed A rating)
  // Multiple deal-breakers → LOWEST max_maturity wins.

  let isCapped = false;
  let cappedBy: DealBreakerCeiling | null = null;
  let finalMaturity = overallMaturity;

  if (dealBreakers.length > 0) {
    let lowestCeilingMaturity = Infinity;

    for (const db of dealBreakers) {
      const ceilingMax = CEILING_MAX_MATURITY[db.ceiling];
      if (ceilingMax !== undefined && ceilingMax < lowestCeilingMaturity) {
        lowestCeilingMaturity = ceilingMax;
        cappedBy = db.ceiling;
      }
    }

    if (lowestCeilingMaturity < overallMaturity) {
      finalMaturity = lowestCeilingMaturity;
      isCapped = true;
    } else {
      cappedBy = null; // Ceiling present but not restrictive
    }
  }

  const overallRating = maturityToRating(finalMaturity);

  return {
    overallMaturity: finalMaturity,
    overallRating,
    preCapRating,
    isCapped,
    cappedBy,
    domainScores,
    dealBreakers,
    activeDomains,
    weightConfig,
  };
}

// ---- Weight config detection ----

function detectWeightConfig(activeDomains: string[]): WeightConfig {
  const hasD7 = activeDomains.includes('D7');
  const hasD8 = activeDomains.includes('D8');

  if (hasD7 && hasD8) return '8-domain';
  if (!hasD7 && hasD8) return '7-domain-no-ai';
  if (hasD7 && !hasD8) return '7-domain-no-compliance';
  return '6-domain';
}

// ---- Remediation helpers ----

/**
 * Derive remediation priority.
 *   P0-CRITICAL: is_deal_breaker=true AND answer ≤ 2
 *   P1-HIGH:     answer < 2 (any question)
 *   P2-MEDIUM:   answer 2.0–3.0
 *   P3-LOW:      answer 3.0–3.9 (below GAP_THRESHOLD of 4)
 *   null:        answer ≥ 4 (no gap)
 */
export function deriveRemediationPriority(
  answerValue: number,
  isDealBreaker: boolean
): 'P0-CRITICAL' | 'P1-HIGH' | 'P2-MEDIUM' | 'P3-LOW' | null {
  if (answerValue >= GAP_THRESHOLD) return null;
  if (isDealBreaker && answerValue <= DEAL_BREAKER_THRESHOLD) return 'P0-CRITICAL';
  if (answerValue < 2) return 'P1-HIGH';
  if (answerValue <= 3) return 'P2-MEDIUM';
  return 'P3-LOW';
}

export function generateGapDescription(
  question: Question,
  answerValue: number
): string {
  const rating = maturityToRating(answerValue);
  return `${question.domain} — ${question.sub_domain}: Current maturity ${answerValue}/5 (${rating}). "${question.question_text}"`;
}

export function generateRecommendation(
  question: Question,
  answerValue: number
): string {
  if (answerValue <= 1) {
    return `Establish baseline capability for ${question.sub_domain}. No documented process exists. Define current state, assign ownership, set target maturity.`;
  }
  if (answerValue <= 2) {
    return `Formalize and document processes for ${question.sub_domain}. Move from ad-hoc to repeatable. Define success criteria and evidence requirements.`;
  }
  if (answerValue <= 3) {
    return `Validate ${question.sub_domain} capabilities through testing. Capture evidence, establish regular cadence, and close documentation gaps.`;
  }
  return `Optimize ${question.sub_domain} from managed to measured. Automate where possible, establish continuous improvement, and report to leadership.`;
}
