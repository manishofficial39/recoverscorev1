-- ============================================================
-- Migration 014: Tag Workshop 60 Questions
-- Selects ~60 highest-signal questions from the 130 deep pool.
-- All deal-breaker questions included + highest-weight per domain.
-- ============================================================
-- Workshop composition:
--   D1: 9 questions (4 deal-breakers + 5 high-weight)
--   D2: 10 questions (8 deal-breakers + 2 high-weight)
--   D3: 8 questions (5 deal-breakers + 3 high-weight)
--   D4: 8 questions (6 deal-breakers + 2 high-weight)
--   D5: 8 questions (4 deal-breakers + 4 high-weight)
--   D6: 9 questions (5 deal-breakers + 4 high-weight)
--   D7: 5 questions (conditional — AI workloads)
--   D8: 5 questions (conditional — regulated industry)
-- Total: 52 mandatory + 10 conditional = 62 max
-- ============================================================

BEGIN;

-- D1: Recovery Testing (9 of 14)
UPDATE questions SET include_in_workshop = TRUE WHERE question_id IN (
  'RS-D1-001', -- DB: Ransomware recovery validation
  'RS-D1-002', -- DB: Backup recoverability test frequency
  'RS-D1-004', -- DB: 3-2-1-1-0 approach
  'RS-D1-005', -- DB: RTO/RPO documented and tested
  'RS-D1-003', -- Recovery at realistic scale
  'RS-D1-006', -- DR exercise methodology
  'RS-D1-007', -- Unannounced DR tests
  'RS-D1-008', -- Recovery evidence packages
  'RS-D1-009'  -- Third-party recovery dependencies tested
);

-- D2: Backup Infrastructure (10 of 22)
UPDATE questions SET include_in_workshop = TRUE WHERE question_id IN (
  'RS-D2-001', -- DB: Immutable backup copies
  'RS-D2-002', -- DB: Air-gapped or offline copies
  'RS-D2-003', -- DB: Backup encryption at rest
  'RS-D2-004', -- DB: Backup access controls (MFA)
  'RS-D2-005', -- DB: Backup monitoring and alerting
  'RS-D2-006', -- DB: Backup scope completeness
  'RS-D2-014', -- DB: SaaS backup coverage
  'RS-D2-015', -- DB: Cloud-native backup strategy
  'RS-D2-007', -- Backup verification automation
  'RS-D2-008'  -- Backup retention policy
);

-- D3: Disaster Recovery (8 of 16)
UPDATE questions SET include_in_workshop = TRUE WHERE question_id IN (
  'RS-D3-001', -- DB: DR plan documented and current
  'RS-D3-002', -- DB: DR plan tested annually
  'RS-D3-003', -- DB: DR site/environment ready
  'RS-D3-009', -- DB: Cloud DR architecture
  'RS-D3-010', -- DB: SaaS DR strategy
  'RS-D3-004', -- DR communication plan
  'RS-D3-005', -- DR automation level
  'RS-D3-006'  -- DR documentation accessibility
);

-- D4: Incident Response (8 of 12)
UPDATE questions SET include_in_workshop = TRUE WHERE question_id IN (
  'RS-D4-001', -- DB: IR plan documented
  'RS-D4-002', -- DB: IR plan tested (tabletop)
  'RS-D4-003', -- DB: IR roles and responsibilities
  'RS-D4-004', -- DB: IR communication protocols
  'RS-D4-006', -- DB: Forensic readiness
  'RS-D4-007', -- DB: Ransomware-specific playbook
  'RS-D4-005', -- IR escalation procedures
  'RS-D4-008'  -- IR retainer agreements
);

-- D5: Organizational Readiness (8 of 14)
UPDATE questions SET include_in_workshop = TRUE WHERE question_id IN (
  'RS-D5-003', -- DB: Executive crisis exercises
  'RS-D5-004', -- DB: Board reporting on cyber risk
  'RS-D5-005', -- DB: Cyber insurance adequacy
  'RS-D5-006', -- DB: Recovery budget allocation
  'RS-D5-001', -- Security awareness training
  'RS-D5-002', -- Cross-functional recovery team
  'RS-D5-007', -- Key person dependency
  'RS-D5-008'  -- Recovery decision authority
);

-- D6: Vendor & Supply Chain (9 of 24)
UPDATE questions SET include_in_workshop = TRUE WHERE question_id IN (
  'RS-D6-001', -- DB: Critical vendor identification
  'RS-D6-003', -- DB: Vendor incident notification
  'RS-D6-004', -- DB: Vendor recovery SLAs
  'RS-D6-006', -- DB: Identity provider redundancy
  'RS-D6-007', -- DB: Communication platform alternatives
  'RS-D6-002', -- Vendor risk assessment process
  'RS-D6-005', -- Vendor concentration risk
  'RS-D6-008', -- Break-glass accounts
  'RS-D6-009'  -- Supply chain cascade mapping
);

-- D7: AI Resilience (5 of 12 — conditional)
UPDATE questions SET include_in_workshop = TRUE WHERE question_id IN (
  'RS-D7-001', -- AI model backup and versioning
  'RS-D7-002', -- Training data protection
  'RS-D7-003', -- AI governance framework
  'RS-D7-004', -- AI supply chain dependencies
  'RS-D7-005'  -- AI incident response
);

-- D8: Compliance & Audit (5 of 16 — conditional)
UPDATE questions SET include_in_workshop = TRUE WHERE question_id IN (
  'RS-D8-009', -- DB: Regulatory notification requirements
  'RS-D8-010', -- DB: Evidence preservation
  'RS-D8-001', -- Compliance framework mapping
  'RS-D8-002', -- Audit readiness
  'RS-D8-003'  -- Risk register maintenance
);

-- ============================================================
-- VERIFY COUNTS
-- ============================================================
DO $$
DECLARE
  workshop_count INT;
  mandatory_count INT;
BEGIN
  SELECT COUNT(*) INTO workshop_count FROM questions WHERE include_in_workshop = TRUE;
  SELECT COUNT(*) INTO mandatory_count FROM questions
    WHERE include_in_workshop = TRUE AND domain NOT IN ('D7: AI Resilience', 'D8: Compliance & Audit');

  IF workshop_count != 62 THEN
    RAISE EXCEPTION 'Expected 62 workshop questions, got %', workshop_count;
  END IF;
  IF mandatory_count != 52 THEN
    RAISE EXCEPTION 'Expected 52 mandatory workshop questions, got %', mandatory_count;
  END IF;

  RAISE NOTICE 'Workshop tagging verified: % total (% mandatory, % conditional)',
    workshop_count, mandatory_count, workshop_count - mandatory_count;
END $$;

COMMIT;
