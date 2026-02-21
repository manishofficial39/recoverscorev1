-- 004_assessments.sql
-- RecoverScore: Assessments table

CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  initiated_by UUID NOT NULL REFERENCES users(id),
  assessment_type TEXT NOT NULL,     -- 'executive' or 'deep'
  status TEXT NOT NULL DEFAULT 'in_progress',  -- 'in_progress','completed','abandoned'
  technology_profile JSONB,          -- Drives D7/D8 conditional activation
  started_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE assessments ADD CONSTRAINT chk_assessment_status
  CHECK (status IN ('in_progress', 'completed', 'abandoned'));

ALTER TABLE assessments ADD CONSTRAINT chk_assessment_type_val
  CHECK (assessment_type IN ('executive', 'deep'));

CREATE INDEX idx_assessments_company ON assessments(company_id);
CREATE INDEX idx_assessments_status ON assessments(status);
CREATE INDEX idx_assessments_type ON assessments(assessment_type);

COMMENT ON TABLE assessments IS 'Assessment sessions. Executive (20Q free) or Deep (130Q paid). DR-008.';
