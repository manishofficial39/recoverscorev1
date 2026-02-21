-- 006_scores.sql
-- RecoverScore: Scores table — INSERT-ONLY (DR-015)
-- Non-negotiable for audit integrity. No UPDATE, no DELETE via app.

CREATE TABLE scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id),
  company_id UUID NOT NULL REFERENCES companies(id),
  overall_maturity NUMERIC(3,2) NOT NULL,
  overall_rating TEXT NOT NULL,       -- 'AAA' through 'D'
  pre_cap_rating TEXT,                -- Rating before deal-breaker ceiling applied
  is_capped BOOLEAN DEFAULT false,
  capped_by TEXT,                     -- Ceiling grade that capped (e.g. 'BB')
  domain_scores JSONB NOT NULL,       -- {domain: {maturity, weight, question_count}}
  deal_breakers JSONB,                -- [{question_id, sub_domain, value, ceiling}]
  active_domains TEXT[] NOT NULL,
  weight_config TEXT NOT NULL,        -- '6-domain','7-domain-no-ai','7-domain-no-compliance','8-domain'
  calculated_at TIMESTAMPTZ DEFAULT now(),
  triggered_by TEXT DEFAULT 'assessment'  -- 'assessment' or 'remediation'
);

ALTER TABLE scores ADD CONSTRAINT chk_rating
  CHECK (overall_rating IN ('AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC', 'D'));

CREATE INDEX idx_scores_company ON scores(company_id);
CREATE INDEX idx_scores_assessment ON scores(assessment_id);
CREATE INDEX idx_scores_calculated ON scores(calculated_at DESC);

COMMENT ON TABLE scores IS 'INSERT-ONLY score history (DR-015). Each calculation creates a new row. Never updated or deleted via application.';
