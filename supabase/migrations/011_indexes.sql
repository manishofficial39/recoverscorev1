-- 011_indexes.sql
-- RecoverScore: Additional composite indexes for common query patterns
-- Primary indexes are created inline in table migrations; these are supplementary.

-- Dashboard: latest score per company
CREATE INDEX idx_scores_company_latest ON scores(company_id, calculated_at DESC);

-- Assessment flow: responses for an active assessment
CREATE INDEX idx_responses_assessment_question ON responses(assessment_id, question_id);

-- Remediation dashboard: open items by priority
CREATE INDEX idx_remediations_company_open ON remediations(company_id, priority)
  WHERE status NOT IN ('resolved', 'wont_fix');

-- Score trend: time-series for a company
CREATE INDEX idx_scores_company_trend ON scores(company_id, calculated_at);

-- GDPR cleanup: find soft-deleted companies past cooling-off
CREATE INDEX idx_companies_deleted ON companies(deleted_at)
  WHERE deleted_at IS NOT NULL;

-- Audit log: GDPR deletion tracking
CREATE INDEX idx_audit_gdpr ON audit_log(action, created_at)
  WHERE action LIKE 'gdpr_%';
