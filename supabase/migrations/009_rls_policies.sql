-- 009_rls_policies.sql
-- RecoverScore: Row Level Security for tenant isolation
-- All tenant-scoped tables use company_id from the users table

-- ============================================================
-- ENABLE RLS ON ALL TABLES
-- ============================================================
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE remediations ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- HELPER: Get current user's company_id
-- ============================================================
CREATE OR REPLACE FUNCTION get_user_company_id()
RETURNS UUID AS $$
  SELECT company_id FROM users WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- COMPANIES
-- ============================================================
-- Users can only see their own company
CREATE POLICY "companies_select_own" ON companies
  FOR SELECT USING (id = get_user_company_id());

-- Only company_admin can update
CREATE POLICY "companies_update_admin" ON companies
  FOR UPDATE USING (
    id = get_user_company_id()
    AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'company_admin')
  );

-- ============================================================
-- USERS
-- ============================================================
-- Users can see all users in their company
CREATE POLICY "users_select_company" ON users
  FOR SELECT USING (company_id = get_user_company_id());

-- Users can update their own profile
CREATE POLICY "users_update_own" ON users
  FOR UPDATE USING (id = auth.uid());

-- company_admin can insert (invite) new users
CREATE POLICY "users_insert_admin" ON users
  FOR INSERT WITH CHECK (
    company_id = get_user_company_id()
    AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'company_admin')
  );

-- ============================================================
-- QUESTIONS (read-only for all authenticated users)
-- ============================================================
CREATE POLICY "questions_select_all" ON questions
  FOR SELECT USING (true);

-- ============================================================
-- ASSESSMENTS
-- ============================================================
CREATE POLICY "assessments_select_company" ON assessments
  FOR SELECT USING (company_id = get_user_company_id());

CREATE POLICY "assessments_insert_company" ON assessments
  FOR INSERT WITH CHECK (company_id = get_user_company_id());

CREATE POLICY "assessments_update_company" ON assessments
  FOR UPDATE USING (company_id = get_user_company_id());

-- ============================================================
-- RESPONSES
-- ============================================================
CREATE POLICY "responses_select_company" ON responses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM assessments a
      WHERE a.id = responses.assessment_id
      AND a.company_id = get_user_company_id()
    )
  );

CREATE POLICY "responses_insert_company" ON responses
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM assessments a
      WHERE a.id = responses.assessment_id
      AND a.company_id = get_user_company_id()
    )
  );

CREATE POLICY "responses_update_company" ON responses
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM assessments a
      WHERE a.id = responses.assessment_id
      AND a.company_id = get_user_company_id()
    )
  );

-- ============================================================
-- SCORES — INSERT-ONLY ENFORCEMENT (DR-015)
-- ============================================================
CREATE POLICY "scores_select_company" ON scores
  FOR SELECT USING (company_id = get_user_company_id());

CREATE POLICY "scores_insert_company" ON scores
  FOR INSERT WITH CHECK (company_id = get_user_company_id());

-- BLOCK UPDATE AND DELETE — non-negotiable audit integrity
CREATE POLICY "scores_no_update" ON scores
  FOR UPDATE USING (false);

CREATE POLICY "scores_no_delete" ON scores
  FOR DELETE USING (false);

-- ============================================================
-- REMEDIATIONS
-- ============================================================
CREATE POLICY "remediations_select_company" ON remediations
  FOR SELECT USING (company_id = get_user_company_id());

CREATE POLICY "remediations_insert_company" ON remediations
  FOR INSERT WITH CHECK (company_id = get_user_company_id());

CREATE POLICY "remediations_update_company" ON remediations
  FOR UPDATE USING (company_id = get_user_company_id());

-- ============================================================
-- AUDIT LOG (read-only for company members, write via service role)
-- ============================================================
CREATE POLICY "audit_select_company" ON audit_log
  FOR SELECT USING (company_id = get_user_company_id());

-- INSERT allowed for all (audit writes happen from server actions)
CREATE POLICY "audit_insert_all" ON audit_log
  FOR INSERT WITH CHECK (true);
