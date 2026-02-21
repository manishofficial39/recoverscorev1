-- 007_remediations.sql
-- RecoverScore: Remediation tracking with AI verification

CREATE TABLE remediations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  score_id UUID NOT NULL REFERENCES scores(id),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id),
  response_id UUID REFERENCES responses(id),
  priority TEXT NOT NULL,             -- 'P0-CRITICAL','P1-HIGH','P2-MEDIUM','P3-LOW'
  gap_description TEXT NOT NULL,
  recommendation TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',  -- 'open','assigned','in_progress','resolved','wont_fix'
  assigned_to UUID REFERENCES users(id),
  resolution_notes TEXT,
  ai_verified BOOLEAN DEFAULT false,
  ai_conversation JSONB DEFAULT '[]'::jsonb,
  ai_verification_rounds INTEGER DEFAULT 0,  -- Max 3 (DR-019)
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE remediations ADD CONSTRAINT chk_priority
  CHECK (priority IN ('P0-CRITICAL', 'P1-HIGH', 'P2-MEDIUM', 'P3-LOW'));

ALTER TABLE remediations ADD CONSTRAINT chk_remediation_status
  CHECK (status IN ('open', 'assigned', 'in_progress', 'resolved', 'wont_fix'));

CREATE TRIGGER remediations_updated_at
  BEFORE UPDATE ON remediations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE INDEX idx_remediations_company ON remediations(company_id);
CREATE INDEX idx_remediations_score ON remediations(score_id);
CREATE INDEX idx_remediations_status ON remediations(status);
CREATE INDEX idx_remediations_priority ON remediations(priority);
CREATE INDEX idx_remediations_assigned ON remediations(assigned_to) WHERE assigned_to IS NOT NULL;

COMMENT ON TABLE remediations IS 'Gap remediation items. AI verification via Claude Sonnet (DR-016, DR-019). Max 3 verification rounds.';
