-- 012_triggers.sql
-- RecoverScore: Database-level enforcement triggers

-- ============================================================
-- SCORES: INSERT-ONLY ENFORCEMENT (DR-015)
-- Belt-and-suspenders: RLS blocks via policy, this blocks at trigger level
-- ============================================================
CREATE OR REPLACE FUNCTION prevent_score_modification()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'Scores table is INSERT-ONLY (DR-015). Updates and deletes are prohibited for audit integrity.';
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER scores_prevent_update
  BEFORE UPDATE ON scores
  FOR EACH ROW EXECUTE FUNCTION prevent_score_modification();

CREATE TRIGGER scores_prevent_delete
  BEFORE DELETE ON scores
  FOR EACH ROW EXECUTE FUNCTION prevent_score_modification();

-- ============================================================
-- GDPR: Nightly cleanup of soft-deleted companies (DR-017)
-- Run via pg_cron or Supabase Edge Function cron
-- Soft delete → 30-day cooling-off → CASCADE DELETE
-- ============================================================
CREATE OR REPLACE FUNCTION gdpr_cleanup_expired()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
  company_record RECORD;
BEGIN
  deleted_count := 0;

  FOR company_record IN
    SELECT id, name FROM companies
    WHERE deleted_at IS NOT NULL
    AND deleted_at < now() - interval '30 days'
  LOOP
    -- Log before permanent deletion
    INSERT INTO audit_log (company_id, action, entity_type, entity_id, details)
    VALUES (
      company_record.id,
      'gdpr_permanent_delete',
      'company',
      company_record.id,
      jsonb_build_object(
        'company_name', company_record.name,
        'cooling_off_expired', true,
        'deleted_at', now()
      )
    );

    -- CASCADE DELETE removes all related data
    DELETE FROM companies WHERE id = company_record.id;
    deleted_count := deleted_count + 1;
  END LOOP;

  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- AUDIT: Auto-log score insertions
-- ============================================================
CREATE OR REPLACE FUNCTION audit_score_insert()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_log (company_id, user_id, action, entity_type, entity_id, details)
  VALUES (
    NEW.company_id,
    auth.uid(),
    'score_calculated',
    'score',
    NEW.id,
    jsonb_build_object(
      'overall_rating', NEW.overall_rating,
      'overall_maturity', NEW.overall_maturity,
      'is_capped', NEW.is_capped,
      'triggered_by', NEW.triggered_by
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER scores_audit_insert
  AFTER INSERT ON scores
  FOR EACH ROW EXECUTE FUNCTION audit_score_insert();

-- ============================================================
-- AUDIT: Log remediation status changes
-- ============================================================
CREATE OR REPLACE FUNCTION audit_remediation_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO audit_log (company_id, user_id, action, entity_type, entity_id, details)
    VALUES (
      NEW.company_id,
      auth.uid(),
      'remediation_status_change',
      'remediation',
      NEW.id,
      jsonb_build_object(
        'old_status', OLD.status,
        'new_status', NEW.status,
        'ai_verified', NEW.ai_verified,
        'priority', NEW.priority
      )
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER remediations_audit_change
  AFTER UPDATE ON remediations
  FOR EACH ROW EXECUTE FUNCTION audit_remediation_change();

COMMENT ON FUNCTION gdpr_cleanup_expired() IS 'Run nightly via cron. Permanently deletes companies after 30-day cooling-off (DR-017).';
