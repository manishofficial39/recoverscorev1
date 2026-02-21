-- 005_responses.sql
-- RecoverScore: Assessment responses

CREATE TABLE responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id),
  answered_by UUID NOT NULL REFERENCES users(id),
  answer_raw TEXT NOT NULL,              -- Original answer key (e.g. 'yes', 'quarterly', '3')
  answer_value NUMERIC(3,1) NOT NULL,    -- Normalized 1.0-5.0
  evidence_notes TEXT,
  answered_at TIMESTAMPTZ DEFAULT now(),
  -- One response per question per assessment (upsert pattern)
  UNIQUE(assessment_id, question_id)
);

CREATE INDEX idx_responses_assessment ON responses(assessment_id);
CREATE INDEX idx_responses_question ON responses(question_id);

COMMENT ON TABLE responses IS 'Individual question responses. answer_value is normalized 1-5 via score_map.';
