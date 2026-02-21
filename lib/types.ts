// ============================================================
// RecoverScore Database Types
// Generated from migration schema — keep in sync
// ============================================================

// ---- Enums ----

export type AssessmentType = 'executive' | 'deep';
export type AssessmentStatus = 'in_progress' | 'completed' | 'abandoned';
export type AnswerType = 'maturity_1_5' | 'yes_no' | 'frequency' | 'response_time' | 'multiple_choice';
export type UserRole = 'company_admin' | 'member' | 'viewer';
export type Rating = 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B' | 'CCC' | 'D';
export type DealBreakerCeiling = 'BB' | 'B' | 'BBB' | 'A';
export type RemediationPriority = 'P0-CRITICAL' | 'P1-HIGH' | 'P2-MEDIUM' | 'P3-LOW';
export type RemediationStatus = 'open' | 'assigned' | 'in_progress' | 'resolved' | 'wont_fix';
export type WeightConfig = '6-domain' | '7-domain-no-ai' | '7-domain-no-compliance' | '8-domain';
export type EmployeeCount = '1-50' | '51-200' | '201-1000' | '1001-5000' | '5000+';

// ---- Row types ----

export interface Company {
  id: string;
  name: string;
  industry: string | null;
  employee_count: EmployeeCount | null;
  region: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  company_id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  invited_by: string | null;
  activated_at: string | null;
  created_at: string;
}

export interface Question {
  id: string;
  question_id: string;
  assessment_type: AssessmentType;
  domain: string;
  sub_domain: string;
  question_text: string;
  answer_type: AnswerType;
  weight: number;
  is_deal_breaker: boolean;
  deal_breaker_ceiling: DealBreakerCeiling | null;
  score_map: Record<string, number> | null;
  validation_probe: string | null;
  is_active: boolean;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface Assessment {
  id: string;
  company_id: string;
  initiated_by: string;
  assessment_type: AssessmentType;
  status: AssessmentStatus;
  technology_profile: TechnologyProfile | null;
  started_at: string;
  completed_at: string | null;
  created_at: string;
}

export interface Response {
  id: string;
  assessment_id: string;
  question_id: string;
  answered_by: string;
  answer_raw: string;
  answer_value: number;
  evidence_notes: string | null;
  answered_at: string;
}

export interface Score {
  id: string;
  assessment_id: string;
  company_id: string;
  overall_maturity: number;
  overall_rating: Rating;
  pre_cap_rating: Rating | null;
  is_capped: boolean;
  capped_by: DealBreakerCeiling | null;
  domain_scores: Record<string, DomainScore>;
  deal_breakers: DealBreakerRecord[] | null;
  active_domains: string[];
  weight_config: WeightConfig;
  calculated_at: string;
  triggered_by: 'assessment' | 'remediation';
}

export interface Remediation {
  id: string;
  score_id: string;
  company_id: string;
  question_id: string;
  response_id: string | null;
  priority: RemediationPriority;
  gap_description: string;
  recommendation: string;
  status: RemediationStatus;
  assigned_to: string | null;
  resolution_notes: string | null;
  ai_verified: boolean;
  ai_conversation: AIConversationEntry[];
  ai_verification_rounds: number;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  company_id: string | null;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
}

// ---- Nested / JSONB types ----

export interface DomainScore {
  maturity: number;
  weight: number;
  question_count: number;
}

export interface DealBreakerRecord {
  question_id: string;
  sub_domain: string;
  value: number;
  ceiling: DealBreakerCeiling;
}

export interface AIConversationEntry {
  role: 'system' | 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface TechnologyProfile {
  uses_ai: boolean;
  regulated_industry: boolean;
  cloud_providers?: string[];
  saas_platforms?: string[];
}

// ---- Scoring engine types ----

export interface ScoreResult {
  overallMaturity: number;
  overallRating: Rating;
  preCapRating: Rating;
  isCapped: boolean;
  cappedBy: DealBreakerCeiling | null;
  domainScores: Record<string, DomainScore>;
  dealBreakers: DealBreakerRecord[];
  activeDomains: string[];
  weightConfig: WeightConfig;
}

export interface RatingDefinition {
  min: number;
  max: number;
  color: string;
  label: string;
}

// ---- Supabase generated types placeholder ----
// Replace with `supabase gen types typescript` output in production

export interface Database {
  public: {
    Tables: {
      companies: { Row: Company; Insert: Omit<Company, 'id' | 'created_at' | 'updated_at'>; Update: Partial<Company> };
      users: { Row: User; Insert: Omit<User, 'created_at'>; Update: Partial<User> };
      questions: { Row: Question; Insert: Omit<Question, 'id' | 'created_at' | 'updated_at'>; Update: Partial<Question> };
      assessments: { Row: Assessment; Insert: Omit<Assessment, 'id' | 'created_at'>; Update: Partial<Assessment> };
      responses: { Row: Response; Insert: Omit<Response, 'id' | 'answered_at'>; Update: Partial<Response> };
      scores: { Row: Score; Insert: Omit<Score, 'id' | 'calculated_at'>; Update: never };
      remediations: { Row: Remediation; Insert: Omit<Remediation, 'id' | 'created_at' | 'updated_at'>; Update: Partial<Remediation> };
      audit_log: { Row: AuditLog; Insert: Omit<AuditLog, 'id' | 'created_at'>; Update: never };
    };
    Functions: {
      get_user_company_id: { Returns: string };
      gdpr_cleanup_expired: { Returns: number };
    };
  };
}
