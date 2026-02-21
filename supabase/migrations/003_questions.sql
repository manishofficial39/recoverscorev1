-- 003_questions.sql
-- RecoverScore: Questions library
-- Column names match seed SQL exactly (assessment_type, question_text, score_map)

CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id TEXT NOT NULL UNIQUE,       -- 'EX-001' or 'RS-D1-001'
  assessment_type TEXT NOT NULL,           -- 'executive' or 'deep'
  domain TEXT NOT NULL,                    -- 'D1: Recovery Testing' (full label with prefix)
  sub_domain TEXT NOT NULL,
  question_text TEXT NOT NULL,
  answer_type TEXT NOT NULL,               -- 'maturity_1_5','yes_no','frequency','response_time','multiple_choice'
  weight INTEGER NOT NULL DEFAULT 1,       -- 1=standard, 2=important, 3=critical
  is_deal_breaker BOOLEAN DEFAULT false,
  deal_breaker_ceiling TEXT,               -- 'BB','B','BBB','A' (null if not deal-breaker)
  score_map JSONB,                         -- JSON normalization map (null for maturity_1_5)
  validation_probe TEXT,                   -- AI verification follow-up question
  is_active BOOLEAN DEFAULT true,
  version INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER questions_updated_at
  BEFORE UPDATE ON questions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE INDEX idx_questions_assessment_type ON questions(assessment_type);
CREATE INDEX idx_questions_domain ON questions(domain);
CREATE INDEX idx_questions_deal_breaker ON questions(is_deal_breaker) WHERE is_deal_breaker = true;

-- Validate answer_type values
ALTER TABLE questions ADD CONSTRAINT chk_answer_type
  CHECK (answer_type IN ('maturity_1_5', 'yes_no', 'frequency', 'response_time', 'multiple_choice'));

-- Validate assessment_type values
ALTER TABLE questions ADD CONSTRAINT chk_assessment_type
  CHECK (assessment_type IN ('executive', 'deep'));

-- Validate deal_breaker_ceiling values
ALTER TABLE questions ADD CONSTRAINT chk_ceiling
  CHECK (deal_breaker_ceiling IS NULL OR deal_breaker_ceiling IN ('BB', 'B', 'BBB', 'A'));

COMMENT ON TABLE questions IS 'Question library. 150 seed: 20 executive + 130 deep (DR-020). Column names are authoritative.';
