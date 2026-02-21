import type { Rating, DealBreakerCeiling, RatingDefinition, WeightConfig } from './types';

// ============================================================
// Rating Scale (8 levels) — DR-003
// Source: score_maps.json → rating_translation
// Boundary rule (DR-007): Exact boundary → higher rating
// ============================================================

export const RATING_SCALE: Record<Rating, RatingDefinition> = {
  AAA: { min: 4.50, max: 5.00, color: '#0D9488', label: 'Exceptional' },
  AA:  { min: 4.00, max: 4.49, color: '#16A34A', label: 'Strong' },
  A:   { min: 3.50, max: 3.99, color: '#65A30D', label: 'Good' },
  BBB: { min: 3.00, max: 3.49, color: '#CA8A04', label: 'Adequate' },
  BB:  { min: 2.50, max: 2.99, color: '#EA580C', label: 'Below Average' },
  B:   { min: 2.00, max: 2.49, color: '#DC2626', label: 'Weak' },
  CCC: { min: 1.50, max: 1.99, color: '#991B1B', label: 'Very Weak' },
  D:   { min: 1.00, max: 1.49, color: '#450A0A', label: 'Critical' },
};

// Ordered from highest to lowest for lookup
export const RATING_ORDER: Rating[] = ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC', 'D'];

/**
 * Map maturity score to rating.
 * DR-007: Exact boundary → higher rating (3.50 = A, not BBB).
 */
export function maturityToRating(maturity: number): Rating {
  for (const rating of RATING_ORDER) {
    if (maturity >= RATING_SCALE[rating].min) {
      return rating;
    }
  }
  return 'D';
}

// ============================================================
// Deal-Breaker Ceiling Map — DR-004, DR-005
// Source: score_maps.json → deal_breaker_evaluation
// CORRECTED from BUG-002: Uses MAX maturity (ceiling cap AT grade, not below)
// ============================================================

export const DEAL_BREAKER_THRESHOLD = 2; // DR-004: answer_value ≤ 2 triggers ceiling

export const CEILING_MAX_MATURITY: Record<DealBreakerCeiling, number> = {
  BB:  2.99,  // Cannot exceed BB rating
  B:   2.49,  // Cannot exceed B rating
  BBB: 3.49,  // Cannot exceed BBB rating
  A:   3.99,  // Cannot exceed A rating
};

// ============================================================
// Domain Weight Configurations — DR-001, DR-002
// Source: score_maps.json → weight_configurations
// ============================================================

export const WEIGHT_CONFIGS: Record<WeightConfig, Record<string, number>> = {
  '8-domain': {
    'D1': 0.22, 'D2': 0.18, 'D3': 0.13, 'D4': 0.13,
    'D5': 0.13, 'D6': 0.09, 'D7': 0.07, 'D8': 0.05,
  },
  '7-domain-no-ai': {
    'D1': 0.23, 'D2': 0.19, 'D3': 0.14, 'D4': 0.14,
    'D5': 0.14, 'D6': 0.10, 'D8': 0.06,
  },
  '7-domain-no-compliance': {
    'D1': 0.24, 'D2': 0.19, 'D3': 0.14, 'D4': 0.14,
    'D5': 0.14, 'D6': 0.09, 'D7': 0.06,
  },
  '6-domain': {
    'D1': 0.25, 'D2': 0.20, 'D3': 0.15, 'D4': 0.15,
    'D5': 0.15, 'D6': 0.10,
  },
};

// ============================================================
// Answer Type Score Maps
// Source: score_maps.json → answer_type_definitions
// ============================================================

export const SCORE_MAPS = {
  yes_no: {
    no: 1,
    yes: 4,
    yes_with_evidence: 5,
  },
  frequency: {
    never: 1,
    annually: 2,
    semi_annually: 3,
    quarterly: 4,
    monthly_or_more: 5,
  },
  response_time: {
    unknown: 1,
    longer_than_1_week: 2,
    within_1_week: 3,
    within_1_2_days: 4,
    same_day: 5,
  },
} as const;

// ============================================================
// Gap / Remediation Thresholds — DR-006
// ============================================================

export const GAP_THRESHOLD = 4;  // answer_value < 4 generates remediation item

export const REMEDIATION_PRIORITIES = {
  'P0-CRITICAL': { minScore: 0, maxScore: 2, isDealBreaker: true, timeframe: 'Immediately' },
  'P1-HIGH':     { minScore: 0, maxScore: 2, isDealBreaker: false, timeframe: '30 days' },
  'P2-MEDIUM':   { minScore: 2, maxScore: 3, isDealBreaker: false, timeframe: '90 days' },
  'P3-LOW':      { minScore: 3, maxScore: 3.9, isDealBreaker: false, timeframe: '6 months' },
} as const;

// ============================================================
// Domain Labels
// ============================================================

export const DOMAIN_LABELS: Record<string, string> = {
  'D1': 'Recovery Testing',
  'D2': 'Backup Infrastructure',
  'D3': 'Disaster Recovery',
  'D4': 'Incident Response',
  'D5': 'Organizational Readiness',
  'D6': 'Vendor & Supply Chain',
  'D7': 'AI Resilience',
  'D8': 'Compliance & Audit',
};

/**
 * Extract domain key (e.g. 'D1') from full domain string (e.g. 'D1: Recovery Testing')
 */
export function extractDomainKey(domain: string): string {
  return domain.split(':')[0].trim();
}

// ============================================================
// AI Verification — DR-019
// ============================================================

export const MAX_AI_VERIFICATION_ROUNDS = 3;
export const MIN_RESOLUTION_NOTES_LENGTH = 50;

// ============================================================
// Product Limits — DR-018
// ============================================================

export const MAX_USERS_PER_COMPANY = 20;
