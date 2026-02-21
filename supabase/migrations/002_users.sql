-- 002_users.sql
-- RecoverScore: Users table

CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'member',  -- 'company_admin','member','viewer'
  invited_by UUID REFERENCES users(id),
  activated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enforce max 20 users per company (DR-018)
CREATE OR REPLACE FUNCTION enforce_user_limit()
RETURNS TRIGGER AS $$
DECLARE
  user_count INT;
BEGIN
  SELECT COUNT(*) INTO user_count
  FROM users
  WHERE company_id = NEW.company_id;

  IF user_count >= 20 THEN
    RAISE EXCEPTION 'Maximum 20 users per company (DR-018). Current count: %', user_count;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_limit_check
  BEFORE INSERT ON users
  FOR EACH ROW EXECUTE FUNCTION enforce_user_limit();

CREATE INDEX idx_users_company ON users(company_id);
CREATE INDEX idx_users_email ON users(email);

COMMENT ON TABLE users IS 'Users linked to Supabase Auth. Max 20 per company (DR-018). Roles: company_admin, member, viewer.';
