-- 001_companies.sql
-- RecoverScore: Companies table

CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  industry TEXT,
  employee_count TEXT,  -- '1-50','51-200','201-1000','1001-5000','5000+'
  region TEXT,
  deleted_at TIMESTAMPTZ,  -- GDPR soft delete (DR-017)
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER companies_updated_at
  BEFORE UPDATE ON companies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

COMMENT ON TABLE companies IS 'Organizations using RecoverScore. Per-org pricing (DR-013). Max 20 users per company (DR-018).';
COMMENT ON COLUMN companies.deleted_at IS 'GDPR soft delete marker. Nightly cron purges after 30-day cooling-off (DR-017).';
