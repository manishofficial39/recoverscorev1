-- ============================================================
-- Migration 013: Three-Tier Assessment Architecture
-- Adds: participants, access_codes tables
-- Modifies: assessments table (new columns)
-- ============================================================

BEGIN;

-- ============================================================
-- 1. PARTICIPANTS (lightweight, no auth)
-- ============================================================
CREATE TABLE participants (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT NOT NULL,
  full_name       TEXT NOT NULL,
  company_name    TEXT NOT NULL,
  industry        TEXT,
  employee_count  TEXT,
  partner_name    TEXT,
  access_code_id  UUID,  -- FK added after access_codes created
  ip_address      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_participants_email ON participants(email);
CREATE INDEX idx_participants_access_code ON participants(access_code_id);
CREATE INDEX idx_participants_partner ON participants(partner_name) WHERE partner_name IS NOT NULL;

-- ============================================================
-- 2. ACCESS CODES
-- ============================================================
CREATE TABLE access_codes (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code              TEXT UNIQUE NOT NULL,
  assessment_type   TEXT NOT NULL CHECK (assessment_type IN ('workshop_60', 'full_115')),
  company_label     TEXT NOT NULL,
  partner_name      TEXT,
  max_participants  INT NOT NULL DEFAULT 30,
  activated_count   INT NOT NULL DEFAULT 0,
  expires_at        TIMESTAMPTZ NOT NULL,
  revoked_at        TIMESTAMPTZ,
  created_by        UUID REFERENCES users(id),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes             TEXT
);

CREATE INDEX idx_access_codes_code ON access_codes(code);
CREATE INDEX idx_access_codes_type ON access_codes(assessment_type);
CREATE INDEX idx_access_codes_expires ON access_codes(expires_at);

-- Add FK from participants to access_codes
ALTER TABLE participants
  ADD CONSTRAINT fk_participants_access_code
  FOREIGN KEY (access_code_id) REFERENCES access_codes(id);

-- ============================================================
-- 3. MODIFY ASSESSMENTS
-- ============================================================

-- New assessment types
ALTER TABLE assessments DROP CONSTRAINT IF EXISTS assessments_assessment_type_check;
ALTER TABLE assessments ADD CONSTRAINT assessments_assessment_type_check
  CHECK (assessment_type IN ('executive', 'workshop_60', 'full_115', 'deep'));
-- 'deep' kept for backward compatibility with existing data

-- New columns
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS participant_id UUID REFERENCES participants(id);
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS access_code_id UUID REFERENCES access_codes(id);
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS assessment_display_id TEXT UNIQUE;
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS locked_at TIMESTAMPTZ;

CREATE INDEX idx_assessments_display_id ON assessments(assessment_display_id);
CREATE INDEX idx_assessments_participant ON assessments(participant_id);
CREATE INDEX idx_assessments_access_code ON assessments(access_code_id);
CREATE INDEX idx_assessments_expires ON assessments(expires_at) WHERE expires_at IS NOT NULL;

-- ============================================================
-- 4. MODIFY QUESTIONS — add workshop flag
-- ============================================================
ALTER TABLE questions ADD COLUMN IF NOT EXISTS include_in_workshop BOOLEAN DEFAULT FALSE;

-- ============================================================
-- 5. ACCESS CODE VALIDATION FUNCTION
-- ============================================================
CREATE OR REPLACE FUNCTION validate_access_code(input_code TEXT)
RETURNS TABLE (
  code_id UUID,
  assessment_type TEXT,
  company_label TEXT,
  partner_name TEXT,
  is_valid BOOLEAN,
  rejection_reason TEXT,
  expires_at TIMESTAMPTZ
) AS $$
DECLARE
  rec RECORD;
BEGIN
  SELECT ac.* INTO rec FROM access_codes ac WHERE ac.code = UPPER(input_code);

  IF rec IS NULL THEN
    RETURN QUERY SELECT
      NULL::UUID, NULL::TEXT, NULL::TEXT, NULL::TEXT,
      FALSE, 'Invalid access code'::TEXT, NULL::TIMESTAMPTZ;
    RETURN;
  END IF;

  IF rec.revoked_at IS NOT NULL THEN
    RETURN QUERY SELECT
      rec.id, rec.assessment_type, rec.company_label, rec.partner_name,
      FALSE, 'This access code has been revoked'::TEXT, rec.expires_at;
    RETURN;
  END IF;

  IF NOW() >= rec.expires_at THEN
    RETURN QUERY SELECT
      rec.id, rec.assessment_type, rec.company_label, rec.partner_name,
      FALSE, 'This access code has expired'::TEXT, rec.expires_at;
    RETURN;
  END IF;

  IF rec.activated_count >= rec.max_participants THEN
    RETURN QUERY SELECT
      rec.id, rec.assessment_type, rec.company_label, rec.partner_name,
      FALSE, 'This access code has reached its participant limit'::TEXT, rec.expires_at;
    RETURN;
  END IF;

  RETURN QUERY SELECT
    rec.id, rec.assessment_type, rec.company_label, rec.partner_name,
    TRUE, NULL::TEXT, rec.expires_at;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- 6. RATE LIMITING TABLE (IP-based)
-- ============================================================
CREATE TABLE rate_limits (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address  TEXT NOT NULL,
  action      TEXT NOT NULL,  -- 'executive_start'
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_rate_limits_ip_action ON rate_limits(ip_address, action, created_at);

-- Auto-cleanup: delete entries older than 1 hour
CREATE OR REPLACE FUNCTION cleanup_rate_limits() RETURNS TRIGGER AS $$
BEGIN
  DELETE FROM rate_limits WHERE created_at < NOW() - INTERVAL '1 hour';
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_cleanup_rate_limits
  AFTER INSERT ON rate_limits
  FOR EACH STATEMENT
  EXECUTE FUNCTION cleanup_rate_limits();

-- ============================================================
-- 7. RLS POLICIES
-- ============================================================

-- Participants: no RLS (public-facing, server writes only)
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;

-- Service role can do everything
CREATE POLICY "Service role full access on participants"
  ON participants FOR ALL
  USING (true) WITH CHECK (true);

-- Access codes: admin-only via authenticated routes
ALTER TABLE access_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on access_codes"
  ON access_codes FOR ALL
  USING (true) WITH CHECK (true);

-- Rate limits: server-only
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on rate_limits"
  ON rate_limits FOR ALL
  USING (true) WITH CHECK (true);

COMMIT;
