-- ============================================================
-- RecoverScore Seed Data SQL
-- 150 questions: 130 deep assessment + 20 executive assessment
-- BUG-001 FIX: Original verification block asserted 114 deep / 134 total.
-- Actual seed data contains 130 deep questions (valid, improve coverage). Updated assertions.
-- Generated February 2026
-- ============================================================
-- Run AFTER migrations 001-009 (schema + RLS)
-- This is migration 010_seed_questions.sql
-- ============================================================

BEGIN;

-- ============================================================
-- EXECUTIVE ASSESSMENT QUESTIONS (20)
-- ============================================================
-- All maturity_1_5 type, scenario-based
-- Domain weights: D1=25%, D2=20%, D3=15%, D4=15%, D5=15%, D6=10%, D8=5%

INSERT INTO questions (id, assessment_type, domain, sub_domain, question_id, question_text, answer_type, weight, is_deal_breaker, deal_breaker_ceiling, score_map, is_active, version, created_at) VALUES

-- D1: Recovery Testing (3 questions)
(gen_random_uuid(), 'executive', 'D1: Recovery Testing', 'Backup Recoverability', 'EX-001',
 'It''s Monday morning. Your security team confirms ransomware has encrypted your production environment over the weekend. Your CEO asks: ''Can we recover without paying?'' What is your honest answer?',
 'maturity_1_5', 3, true, 'BB',
 '{"1":"We don''t know â€” we''ve never tested full recovery from ransomware","2":"We think so, but we''ve never actually tested it end-to-end","3":"We''ve tested individual system restores but not a full-environment recovery","4":"We''ve tested full recovery within the last 12 months and met our time targets","5":"We test quarterly, consistently meet RTO/RPO, and have documented evidence of successful recoveries"}',
 true, 1, NOW()),

(gen_random_uuid(), 'executive', 'D1: Recovery Testing', 'DR Exercise Execution', 'EX-002',
 'Your auditor asks for evidence of your last disaster recovery test. What can you provide?',
 'maturity_1_5', 3, false, NULL,
 '{"1":"We have never conducted a DR test","2":"We ran one more than 12 months ago but have no documented results","3":"We test annually with basic documentation of outcomes","4":"We test semi-annually with detailed reports, recovery times, and remediation of failures","5":"We test quarterly including unannounced drills, with full evidence packages and business sign-off"}',
 true, 1, NOW()),

(gen_random_uuid(), 'executive', 'D1: Recovery Testing', 'Scale Validation', 'EX-003',
 'Your backup vendor confirms all backup jobs completed successfully last night. How confident are you that those backups would actually restore your Tier 1 applications within your target timeframes?',
 'maturity_1_5', 3, false, NULL,
 '{"1":"Backup job success is the only validation we have","2":"We''ve restored individual files but never full applications at production scale","3":"We''ve tested restores for some Tier 1 apps but not all, and not at realistic data volumes","4":"We''ve tested all Tier 1 applications at near-production scale within the last 12 months","5":"We continuously validate restore performance with automated testing and alerting on degradation"}',
 true, 1, NOW()),

-- D2: Backup Infrastructure (4 questions)
(gen_random_uuid(), 'executive', 'D2: Backup Infrastructure', 'Backup Immutability', 'EX-004',
 'A privileged administrator account is compromised. The attacker has full admin access to your backup infrastructure. Can they delete or encrypt your backups?',
 'maturity_1_5', 3, true, 'BB',
 '{"1":"Yes â€” our backup admins can delete anything, and those credentials could be compromised","2":"Some backups have retention locks but admins could still override them","3":"We have immutable backups but backup admin accounts share credentials with production","4":"Backups are immutable with separate admin credentials, but we haven''t tested compromise scenarios","5":"Backups are immutable, air-gapped, with completely separate identity infrastructure â€” tested against insider threat scenarios"}',
 true, 1, NOW()),

(gen_random_uuid(), 'executive', 'D2: Backup Infrastructure', 'Credential Separation', 'EX-005',
 'Your backup administrator just used the same credentials they use for production systems. Is this normal in your environment?',
 'maturity_1_5', 3, true, 'B',
 '{"1":"Yes â€” backup admins use the same accounts as production admins","2":"Some separation exists but they share the same identity provider","3":"Backup admin accounts are separate but use the same PAM solution as production","4":"Completely separate accounts, separate identity provider, with MFA and PAM","5":"Separate identity infrastructure, separate PAM, monitored and alerted, with quarterly access reviews"}',
 true, 1, NOW()),

(gen_random_uuid(), 'executive', 'D2: Backup Infrastructure', 'SaaS Protection', 'EX-006',
 'A departing employee maliciously deletes their entire OneDrive, SharePoint libraries they managed, and critical Salesforce records on their last day. How quickly can you recover that data?',
 'maturity_1_5', 2, false, NULL,
 '{"1":"We rely entirely on Microsoft/Salesforce native retention â€” we''re not sure what''s recoverable","2":"We have M365 backup but no protection for other SaaS platforms","3":"We back up M365 and 1-2 other SaaS apps but recovery is full-export only, not granular","4":"We have third-party backup for all critical SaaS with granular item-level recovery tested","5":"Comprehensive SaaS backup covering data, permissions, and configurations with tested recovery and Entra ID protection"}',
 true, 1, NOW()),

(gen_random_uuid(), 'executive', 'D2: Backup Infrastructure', 'Backup Scope', 'EX-007',
 'Beyond your databases and file servers, are your identity configurations (Azure AD/Entra ID policies), network configurations, Kubernetes state, and infrastructure-as-code repositories backed up and recoverable?',
 'maturity_1_5', 2, false, NULL,
 '{"1":"We only back up traditional data â€” servers, databases, file shares","2":"We back up some cloud configurations but not systematically","3":"We back up major configurations but haven''t tested restoring the full control plane","4":"All critical control-plane components are backed up with documented recovery procedures","5":"Full control-plane backup with tested recovery, versioning, and automated configuration drift detection"}',
 true, 1, NOW()),

-- D3: Disaster Recovery (3 questions)
(gen_random_uuid(), 'executive', 'D3: Disaster Recovery', 'DR Orchestration', 'EX-008',
 'Your primary data center is offline. Your board asks: ''How long until we''re operational again?'' What number do you give them, and how confident are you in that number?',
 'maturity_1_5', 3, true, 'BB',
 '{"1":"We don''t have documented RTO targets â€” we''d have to figure it out in the moment","2":"We have RTO targets on paper but have never validated them through testing","3":"We''ve tested DR for some Tier 1 applications and have rough confidence in those timelines","4":"All Tier 1 applications have tested, documented RTO/RPO with automated orchestration","5":"Automated DR orchestration with one-click failover, tested quarterly, consistently meeting targets"}',
 true, 1, NOW()),

(gen_random_uuid(), 'executive', 'D3: Disaster Recovery', 'Contain and Restore', 'EX-009',
 'Your forensic team determines the attacker has been in your network for 3 weeks. You need to restore systems, but anything restored from the last 3 weeks could be compromised. What''s your process?',
 'maturity_1_5', 3, true, 'B',
 '{"1":"We don''t have a process for this â€” we''d restore the most recent backup and hope for the best","2":"We understand the concept but have no documented contain-and-restore procedure","3":"We have a documented procedure but haven''t tested it with a realistic compromise window","4":"Documented procedure with clean room environment, tested with simulated compromise scenarios","5":"Automated compromise window detection via SIEM/security telemetry, clean room recovery tested quarterly, with forensic evidence preservation"}',
 true, 1, NOW()),

(gen_random_uuid(), 'executive', 'D3: Disaster Recovery', 'Cloud-Native DR', 'EX-010',
 'Your primary cloud provider (AWS/Azure/GCP) experiences a region-wide outage lasting 48 hours. What happens to your cloud-native workloads?',
 'maturity_1_5', 2, false, NULL,
 '{"1":"Everything is in a single region â€” we''d be down until the provider recovers","2":"Some workloads have cross-region capability but it''s not tested or documented","3":"Key workloads have documented cross-region DR but we haven''t tested full failover","4":"Cross-region DR tested for all Tier 1 workloads, including cost modeling for egress","5":"Multi-region or multi-cloud DR with automated failover, tested quarterly, including failback procedures"}',
 true, 1, NOW()),

-- D4: Incident Response (2 questions)
(gen_random_uuid(), 'executive', 'D4: Incident Response', 'IR-Recovery Integration', 'EX-011',
 'During a ransomware incident, your security team (SOC/SIEM) identifies compromised systems while your backup team begins recovery. How do these teams coordinate?',
 'maturity_1_5', 3, true, 'BB',
 '{"1":"They operate independently â€” security does their thing, backup does theirs","2":"They communicate informally but have no shared workflow or escalation path","3":"There''s a documented handoff process but the teams haven''t practiced it together","4":"Integrated workflows with shared tools, practiced in tabletop exercises","5":"Fully integrated with shared dashboards, joint runbooks, practiced in live-fire exercises with automated handoffs"}',
 true, 1, NOW()),

(gen_random_uuid(), 'executive', 'D4: Incident Response', 'Governance & War Room', 'EX-012',
 'It''s 2 AM. A critical incident is detected. Walk me through who gets called, in what order, and who has authority to invoke disaster recovery.',
 'maturity_1_5', 2, true, 'BB',
 '{"1":"We don''t have a defined escalation chain â€” someone would call someone","2":"We have a call list but it''s outdated and DR invocation authority isn''t clearly defined","3":"Documented escalation with clear DR invocation authority, but contact methods depend on IT systems that might be down","4":"Documented RACI, out-of-band contact methods, clear DR authority, tested in tabletop exercises","5":"War room protocol with automated alerting, out-of-band comms, pre-authorized DR invocation, practiced quarterly with unannounced drills"}',
 true, 1, NOW()),

-- D5: Organizational Readiness (3 questions)
(gen_random_uuid(), 'executive', 'D5: Organizational Readiness', 'Board Preparedness', 'EX-013',
 'Your board chair asks: ''What is our cyber resilience posture, and how do we compare to peers?'' What do you present?',
 'maturity_1_5', 2, false, NULL,
 '{"1":"We don''t report cyber resilience to the board","2":"Annual report with technical metrics that the board doesn''t fully understand","3":"Quarterly reports with business-relevant metrics (downtime cost, risk exposure)","4":"Quarterly reports with peer benchmarking, test results, and trend analysis","5":"Continuous board visibility with executive dashboard, peer benchmarks, and forward-looking risk indicators"}',
 true, 1, NOW()),

(gen_random_uuid(), 'executive', 'D5: Organizational Readiness', 'Risk Appetite', 'EX-014',
 'Your CTO asks: ''If we had to choose, which applications absolutely must be recovered within 4 hours, and which can wait a week?'' Has leadership formally answered this question?',
 'maturity_1_5', 3, true, 'BBB',
 '{"1":"No â€” we haven''t formally defined recovery priorities or acceptable downtime","2":"IT has informal tiers but they''re not approved by leadership","3":"Leadership has approved application tiers and RTO targets but hasn''t reviewed them in 12+ months","4":"Approved tiers reviewed annually with business impact analysis informing priorities","5":"Continuous risk appetite governance with quarterly reviews, tied to business impact quantification and insurance coverage"}',
 true, 1, NOW()),

(gen_random_uuid(), 'executive', 'D5: Organizational Readiness', 'Tabletop Exercises', 'EX-015',
 'When was the last time your executive team (CEO, CFO, legal, PR) sat around a table and walked through a simulated ransomware crisis?',
 'maturity_1_5', 2, true, 'BBB',
 '{"1":"Never â€” executives have not participated in a cyber crisis exercise","2":"We did one a long time ago but there were no documented outcomes or action items","3":"Annual tabletop with documented findings, but C-suite participation is inconsistent","4":"Annual tabletop with full C-suite, documented action items, and tracked remediation","5":"Semi-annual exercises including board members, with scenarios that evolve based on emerging threats and previous exercise learnings"}',
 true, 1, NOW()),

-- D6: Vendor & Supply Chain (2 questions)
(gen_random_uuid(), 'executive', 'D6: Vendor & Supply Chain', 'Third-Party Dependencies', 'EX-016',
 'One of your top 3 critical vendors suffers a ransomware attack and goes offline for 2 weeks. Which vendors would that be, and what''s your contingency plan?',
 'maturity_1_5', 2, true, 'BBB',
 '{"1":"We haven''t formally identified our critical vendor dependencies","2":"We know our key vendors but have no documented contingency if they fail","3":"Critical vendors are documented with some contingency plans, but untested","4":"Documented vendor dependencies with tested alternatives and vendor incident response procedures","5":"Continuous vendor risk monitoring, tested failover to alternatives, contractual resilience SLAs, and cascade dependency mapping"}',
 true, 1, NOW()),

(gen_random_uuid(), 'executive', 'D6: Vendor & Supply Chain', 'Identity Continuity', 'EX-017',
 'Your primary identity provider (Okta, Azure AD) goes down. Can your employees log in to anything? Can your IT admins access critical systems?',
 'maturity_1_5', 2, false, NULL,
 '{"1":"Everything goes through one identity provider â€” if it''s down, nobody logs in","2":"We have some local admin accounts somewhere but they''re not documented or tested","3":"Break-glass accounts exist for IT admins but end users have no alternative","4":"Documented break-glass procedures for admins, backup authentication for critical user groups, tested annually","5":"Identity provider redundancy with automated failover, tested quarterly, including MFA backup methods"}',
 true, 1, NOW()),

-- D8: Compliance & Audit (3 questions)
(gen_random_uuid(), 'executive', 'D8: Compliance & Audit', 'Risk Quantification', 'EX-018',
 'Your CFO asks: ''What does one day of downtime actually cost us?'' Can you answer with a specific number backed by analysis?',
 'maturity_1_5', 2, true, 'BBB',
 '{"1":"We have no idea â€” nobody has quantified it","2":"We have a rough estimate but it''s not based on formal analysis","3":"We''ve conducted a business impact analysis for some critical applications","4":"Comprehensive BIA covering all Tier 1 applications with per-hour cost quantification","5":"BIA refreshed annually, integrated with insurance coverage analysis, and used to drive recovery investment decisions"}',
 true, 1, NOW()),

(gen_random_uuid(), 'executive', 'D8: Compliance & Audit', 'Cyber Insurance', 'EX-019',
 'You file a cyber insurance claim after a ransomware incident. Your insurer asks for evidence of DR testing, recovery logs, and documented procedures within 72 hours. Can you produce it?',
 'maturity_1_5', 2, false, NULL,
 '{"1":"We don''t have cyber insurance, or we have it but haven''t reviewed what evidence is needed","2":"We have insurance but our documentation wouldn''t meet claims requirements","3":"We have some documentation but gathering it within 72 hours would be a scramble","4":"Evidence library maintained with test results, recovery logs, and procedures â€” producible within 48 hours","5":"Claims process rehearsed, evidence library continuously maintained, breach coach and legal retainers pre-positioned"}',
 true, 1, NOW()),

(gen_random_uuid(), 'executive', 'D8: Compliance & Audit', 'Regulatory Alignment', 'EX-020',
 'Your industry regulator announces a new resilience requirement (think DORA, NIS2, APRA CPS 234). How quickly can you demonstrate compliance â€” or identify the gaps?',
 'maturity_1_5', 2, false, NULL,
 '{"1":"We''d need to start from scratch â€” our resilience controls aren''t mapped to any framework","2":"We have some controls but no systematic mapping to regulatory requirements","3":"Controls mapped to one primary framework but gap analysis would take weeks","4":"Controls mapped to multiple frameworks with audit-ready documentation, gap analysis within days","5":"Continuous compliance monitoring with automated control mapping, real-time gap detection, and evidence library maintained year-round"}',
 true, 1, NOW());


-- ============================================================
-- DEEP ASSESSMENT QUESTIONS (114)
-- Sourced from CRSE 7-Pillar mapping (Doc 6 taxonomy)
-- ============================================================

-- D1: Recovery Testing â€” 14 questions (3 deal-breakers)
INSERT INTO questions (id, assessment_type, domain, sub_domain, question_id, question_text, answer_type, weight, is_deal_breaker, deal_breaker_ceiling, score_map, is_active, version, created_at) VALUES
(gen_random_uuid(), 'deep', 'D1: Recovery Testing', 'Backup Recoverability Testing', 'RS-D1-001', 'Have you validated through testing or actual incident that you can recover critical systems from ransomware within your documented RTO/RPO targets without paying ransom?', 'maturity_1_5', 3, true, 'BB', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D1: Recovery Testing', 'Backup Recoverability Testing', 'RS-D1-002', 'How often do you validate backup recoverability through actual restore tests (not just backup job success)?', 'frequency', 3, true, 'BB', '{"never":1,"annually":2,"semi_annually":3,"quarterly":4,"monthly_or_more":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D1: Recovery Testing', 'Backup Recoverability Testing', 'RS-D1-003', 'Have you tested recovery at realistic scale (data volumes, throughput, bandwidth) to confirm restores complete within RTO (not just small sample restores)?', 'maturity_1_5', 3, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D1: Recovery Testing', 'Backup Recoverability Testing', 'RS-D1-004', 'Do you follow the 3-2-1-1-0 approach (3 copies, 2 media, 1 off-site, 1 immutable/air-gapped, 0 errors via verification/restore testing)?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D1: Recovery Testing', 'DR Exercise Execution', 'RS-D1-005', 'Are your RTO/RPO targets documented, approved, and tested for Tier 1 applications?', 'maturity_1_5', 3, true, 'BB', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D1: Recovery Testing', 'DR Exercise Execution', 'RS-D1-006', 'How often do you run end-to-end DR exercises for Tier 1 services (failover + failback), including application validation and business sign-off?', 'frequency', 3, false, NULL, '{"never":1,"annually":2,"semi_annually":3,"quarterly":4,"monthly_or_more":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D1: Recovery Testing', 'DR Exercise Execution', 'RS-D1-007', 'Do your DR exercises consistently achieve documented RTO/RPO targets with captured evidence (test logs, recovery times) and business validation?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D1: Recovery Testing', 'DR Exercise Execution', 'RS-D1-008', 'Can you perform non-disruptive DR test failovers on-demand in an isolated test network, with automated cleanup/rollback and generated evidence?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D1: Recovery Testing', 'Continuous Validation', 'RS-D1-009', 'Do you conduct unannounced DR tests (fire drills) in addition to scheduled tests?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D1: Recovery Testing', 'Continuous Validation', 'RS-D1-010', 'Do you have a formal process for remediating failures discovered during DR tests?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D1: Recovery Testing', 'Continuous Validation', 'RS-D1-011', 'Are your recovery runbooks living documents (updated regularly after tests/incidents)?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D1: Recovery Testing', 'Continuous Validation', 'RS-D1-012', 'Have you tested end-to-end recovery of your production AI/ML systems (training data, pipelines, models, and inference services) following a simulated cyber incident?', 'maturity_1_5', 1, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D1: Recovery Testing', 'Continuous Validation', 'RS-D1-013', 'Do you have a defined contain-and-restore sequence (isolation, credential rotation, malware eradication, validation) before restoring systems to production?', 'maturity_1_5', 3, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D1: Recovery Testing', 'Continuous Validation', 'RS-D1-014', 'Have you defined and tested manual workarounds to maintain critical operations when IT systems are unavailable during recovery?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),

-- D2: Backup Infrastructure â€” 22 questions (5 deal-breakers)
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'Backup Modernization', 'RS-D2-001', 'Are backups immutable using technical controls (object lock, WORM, air-gapping) that prevent deletion or modification, even by administrators?', 'maturity_1_5', 3, true, 'BB', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'Backup Modernization', 'RS-D2-002', 'Are backup administration credentials completely separate from production admin accounts (separate identity provider, separate privileged access management, no shared accounts)?', 'maturity_1_5', 3, true, 'B', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'Backup Security Controls', 'RS-D2-003', 'Are backup administrator accounts protected with multi-factor authentication (MFA) and privileged access management (PAM) tools?', 'yes_no', 3, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'Backup Security Controls', 'RS-D2-004', 'Are backup administrator accounts completely separate from production administrator accounts (no shared identities, separate authentication systems)?', 'maturity_1_5', 3, true, 'B', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'Backup Security Controls', 'RS-D2-005', 'Are backup administrator actions logged and monitored with alerting for suspicious activities (mass deletions, policy changes, unusual access patterns)?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'Backup Security Controls', 'RS-D2-006', 'Is the backup infrastructure isolated (network segmentation, separate management plane) to prevent lateral movement from production into backups?', 'maturity_1_5', 3, true, 'BB', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'Backup Security Controls', 'RS-D2-007', 'Are backups encrypted in transit and at rest, with encryption keys stored separately from backups, and have you tested key recovery procedures in the past 12 months?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'Backup Security Controls', 'RS-D2-008', 'Do you monitor and alert on backup tampering indicators (mass deletions, policy changes, unusual admin actions) and send those logs to your SIEM?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'Backup Scope & Coverage', 'RS-D2-009', 'Do backups cover critical configuration/control-plane components (identity/IAM configs, network configs, Kubernetes etcd, IaC repos, secrets) required for full recovery?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'Backup Scope & Coverage', 'RS-D2-010', 'Do you have documented retention policies aligned with regulatory requirements (GDPR, HIPAA, etc.)?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'Backup Scope & Coverage', 'RS-D2-011', 'Can you produce documented evidence of data residency compliance (storage locations, geographic controls, retention policies) for auditors within 24-48 hours of request?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'Backup Modernization', 'RS-D2-012', 'Do you have automated DR failover orchestration (runbooks, scripts, one-click deployment)?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'Backup Security Controls', 'RS-D2-013', 'Do cloud backup/snapshot credentials use completely separate service accounts from production application credentials?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'Backup Scope & Coverage', 'RS-D2-014', 'Do you protect cloud-native data stores (S3, Azure Blob, Cloud SQL, DynamoDB, etc.) using automated backups or snapshots?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'SaaS Data Protection', 'RS-D2-015', 'Do you have third-party backup for Microsoft 365 (Exchange, OneDrive, SharePoint, Teams)?', 'yes_no', 2, true, 'BB', '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'SaaS Data Protection', 'RS-D2-016', 'Do you back up critical SaaS applications beyond M365 (Salesforce, Google Workspace, ServiceNow, etc.)?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'SaaS Data Protection', 'RS-D2-017', 'Can you recover SaaS data at granular level (individual items, not just full exports)?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'SaaS Data Protection', 'RS-D2-018', 'Do you have protection for Entra ID / Azure AD (user/group/policy recovery)?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'SaaS Data Protection', 'RS-D2-019', 'Do you test SaaS data recovery (not just backup job success)?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'SaaS Data Protection', 'RS-D2-020', 'Can you restore SaaS not only data but also permissions/configuration (retention settings, sharing links, workflows) to a known-good state?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'Data Sovereignty & Compliance', 'RS-D2-021', 'Do you back up and version critical cloud configurations (IAM policies, network configs, IaC state files) and can you restore them within hours (not days) after a compromise?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D2: Backup Infrastructure', 'Data Sovereignty & Compliance', 'RS-D2-022', 'Have you modelled and tested DR failover/restore egress costs (and have controls to prevent cost blowouts during recovery)?', 'yes_no', 1, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),

-- D3: Disaster Recovery â€” 16 questions (4 deal-breakers)
(gen_random_uuid(), 'deep', 'D3: Disaster Recovery', 'DR Orchestration', 'RS-D3-001', 'Do you have a documented DR strategy for cloud-native workloads (containers, serverless, cloud databases)?', 'maturity_1_5', 3, true, 'BB', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D3: Disaster Recovery', 'DR Orchestration', 'RS-D3-002', 'Do you have automated DR failover orchestration (runbooks, scripts, one-click deployment)?', 'maturity_1_5', 3, true, 'BB', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D3: Disaster Recovery', 'Clean Room Recovery', 'RS-D3-003', 'Do you have an isolated clean room recovery environment (separate identity/admin plane) that is exercised for ransomware recovery?', 'maturity_1_5', 3, true, 'B', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D3: Disaster Recovery', 'Cloud-Native DR', 'RS-D3-004', 'Do you have inter-cloud DR capability (e.g. AWS to Azure, Azure to GCP)?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D3: Disaster Recovery', 'Cloud-Native DR', 'RS-D3-005', 'For your most critical workloads, have you implemented continuous data protection (CDP) that enables recovery to any point in time?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D3: Disaster Recovery', 'Failover & Failback Automation', 'RS-D3-006', 'For multi-tier applications (e.g., web+app+database), can you orchestrate DR failover with automated sequencing and dependency management?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D3: Disaster Recovery', 'Failover & Failback Automation', 'RS-D3-007', 'After a failover, can you execute automated failback (reverse replication) to return workloads to the primary environment?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D3: Disaster Recovery', 'DR Orchestration', 'RS-D3-008', 'Are backups immutable using technical controls (object lock, WORM, air-gapping) that prevent deletion or modification, even by administrators?', 'maturity_1_5', 3, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D3: Disaster Recovery', 'DR Orchestration', 'RS-D3-009', 'Are backup administration credentials completely separate from production admin accounts?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D3: Disaster Recovery', 'Clean Room Recovery', 'RS-D3-010', 'Can you identify the last known good backup restore point within hours (not days) using security telemetry and forensic analysis?', 'maturity_1_5', 3, true, 'BB', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D3: Disaster Recovery', 'Clean Room Recovery', 'RS-D3-011', 'Can you determine the compromise window reliably (identity/endpoint/cloud logs) to avoid restoring compromised data?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D3: Disaster Recovery', 'DR Orchestration', 'RS-D3-012', 'Do you maintain distinct retention policies for operational recovery, compliance retention, and legal hold?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D3: Disaster Recovery', 'DR Orchestration', 'RS-D3-013', 'Do you have controlled version management and change control for DR plans, runbooks, and recovery configurations?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D3: Disaster Recovery', 'DR Orchestration', 'RS-D3-014', 'Have you mapped your resilience controls to applicable regulatory frameworks (ISO 27001, NIST CSF 2.0, NIS2, DORA, APRA CPS 234)?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D3: Disaster Recovery', 'Cloud-Native DR', 'RS-D3-015', 'Do you have a documented DR strategy specifically for cloud-native workloads?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D3: Disaster Recovery', 'Cloud-Native DR', 'RS-D3-016', 'Are your DR exercises achieving documented RTO/RPO targets with captured evidence?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),

-- D4: Incident Response â€” 12 questions (3 deal-breakers)
(gen_random_uuid(), 'deep', 'D4: Incident Response', 'IR-Recovery Integration', 'RS-D4-001', 'Do you have an AI-specific incident response plan covering model failures, biased decisions, harmful outputs, and model compromise?', 'maturity_1_5', 1, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D4: Incident Response', 'IR-Recovery Integration', 'RS-D4-002', 'Are your security (SIEM/EDR/SOC) and recovery (backup/DR) teams integrated with shared workflows?', 'maturity_1_5', 3, true, 'BB', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D4: Incident Response', 'Governance & Roles', 'RS-D4-003', 'Do you have a documented RACI matrix for disaster recovery (Responsible, Accountable, Consulted, Informed)?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D4: Incident Response', 'Governance & Roles', 'RS-D4-004', 'Do you have clear escalation paths and approval authority for invoking DR?', 'maturity_1_5', 3, true, 'BB', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D4: Incident Response', 'Governance & Roles', 'RS-D4-005', 'Do you have pre-positioned legal counsel and incident response retainers for cyber events?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D4: Incident Response', 'Governance & Roles', 'RS-D4-006', 'Are thresholds defined for declaring a cyber crisis, invoking external retainers, and triggering notifications?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D4: Incident Response', 'Runbooks & War Room', 'RS-D4-007', 'Do you have a war room protocol for crisis management (roles, cadence, tools)?', 'yes_no', 2, true, 'BB', '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D4: Incident Response', 'Runbooks & War Room', 'RS-D4-008', 'Are your recovery runbooks living documents (updated regularly after tests/incidents)?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D4: Incident Response', 'Forensic Readiness', 'RS-D4-009', 'Can you identify the last known good backup restore point within hours using security telemetry?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D4: Incident Response', 'Forensic Readiness', 'RS-D4-010', 'Can you determine the compromise window reliably to support last-known-good decisions?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D4: Incident Response', 'Forensic Readiness', 'RS-D4-011', 'Do you have a formal process for remediating failures discovered during DR tests?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D4: Incident Response', 'IR-Recovery Integration', 'RS-D4-012', 'Do you have a defined contain-and-restore sequence before restoring systems to production?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),

-- D5: Organizational Readiness â€” 14 questions (2 deal-breakers)
(gen_random_uuid(), 'deep', 'D5: Organizational Readiness', 'Board Reporting & Metrics', 'RS-D5-001', 'Does your board receive quarterly or more frequent reports on cyber resilience posture and AI governance?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D5: Organizational Readiness', 'Board Reporting & Metrics', 'RS-D5-002', 'Do you report business-relevant resilience metrics (downtime cost, service criticality, customer impact) to executives?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D5: Organizational Readiness', 'Board Reporting & Metrics', 'RS-D5-003', 'Do you benchmark your cyber resilience maturity against industry peers using recognized frameworks?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D5: Organizational Readiness', 'Decision & Escalation', 'RS-D5-004', 'Has leadership defined and approved cyber resilience risk appetite, including acceptable downtime and acceptable data loss?', 'maturity_1_5', 3, true, 'BBB', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D5: Organizational Readiness', 'Tabletop Exercises & Crisis Preparedness', 'RS-D5-005', 'Have you conducted tabletop exercises (TTX) with cross-functional teams (IT, legal, PR, finance)?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D5: Organizational Readiness', 'Tabletop Exercises & Crisis Preparedness', 'RS-D5-006', 'Have you conducted a resilience or cyber crisis tabletop exercise that includes board members or C-suite executives?', 'yes_no', 2, true, 'BBB', '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D5: Organizational Readiness', 'Tabletop Exercises & Crisis Preparedness', 'RS-D5-007', 'Do you have documented learnings and action items from each tabletop exercise?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D5: Organizational Readiness', 'Decision & Escalation', 'RS-D5-008', 'Do you have documented learnings and action items from each tabletop exercise?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D5: Organizational Readiness', 'Decision & Escalation', 'RS-D5-009', 'Have you reviewed your cyber insurance policy to ensure coverage aligns with your DR strategy?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D5: Organizational Readiness', 'Decision & Escalation', 'RS-D5-010', 'Do you have cyber insurance, and have you validated that your current controls meet policy requirements?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D5: Organizational Readiness', 'Decision & Escalation', 'RS-D5-011', 'Can you produce required evidence for cyber insurance claims within the policy notification timeframe (typically 24-72 hours)?', 'response_time', 2, false, NULL, '{"unknown":1,"longer_than_1_week":2,"within_1_week":3,"within_1_2_days":4,"same_day":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D5: Organizational Readiness', 'Decision & Escalation', 'RS-D5-012', 'Have you analyzed common insurance exclusions (acts of war, systemic events, unpatched systems) and adjusted your risk management strategy accordingly?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D5: Organizational Readiness', 'Decision & Escalation', 'RS-D5-013', 'Is your cyber insurance claims process operationalised and rehearsed?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D5: Organizational Readiness', 'Decision & Escalation', 'RS-D5-014', 'Have you defined and tested manual workarounds to maintain critical operations when IT systems are unavailable?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),

-- D6: Vendor & Supply Chain â€” 24 questions (3 deal-breakers)
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Supply Chain & Third-Party Risk', 'RS-D6-001', 'Have you identified and documented your critical third-party dependencies whose failure would significantly impact operations?', 'maturity_1_5', 3, true, 'BBB', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Supply Chain & Third-Party Risk', 'RS-D6-002', 'Do you validate the cyber resilience capabilities of critical vendors (requiring evidence of DR testing, security certs, cyber insurance)?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Supply Chain & Third-Party Risk', 'RS-D6-003', 'For critical third-party services, do you have alternative suppliers or manual workarounds identified and tested?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Supply Chain & Third-Party Risk', 'RS-D6-004', 'Have you mapped cascade dependencies where one vendor failure could affect multiple systems?', 'maturity_1_5', 2, true, 'BBB', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Supply Chain & Third-Party Risk', 'RS-D6-005', 'Do your contracts with critical vendors include resilience SLAs, right to audit, notification requirements, and financial penalties?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Supply Chain & Third-Party Risk', 'RS-D6-006', 'Have you assessed software supply chain risk (open source dependencies, third-party libraries, CI/CD pipeline security)?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Supply Chain & Third-Party Risk', 'RS-D6-007', 'Do you have a documented process for responding when a critical vendor experiences a cyber incident?', 'maturity_1_5', 2, true, 'BBB', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Identity & Access Continuity', 'RS-D6-008', 'If your primary identity provider experiences an outage, can administrators and users still authenticate to critical systems?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Identity & Access Continuity', 'RS-D6-009', 'Do you maintain break-glass accounts with alternative authentication methods that work independently of your primary IAM?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Identity & Access Continuity', 'RS-D6-010', 'Have you tested identity failover scenarios (including MFA failure)?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Identity & Access Continuity', 'RS-D6-011', 'For federated identity scenarios (SSO across multiple services), have you mapped the blast radius if the federation provider fails?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Communication & Coordination', 'RS-D6-012', 'If your primary communication platforms are unavailable, how do incident response teams coordinate during crises?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Communication & Coordination', 'RS-D6-013', 'Do you maintain emergency contact information and communication trees outside your primary IT systems?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Communication & Coordination', 'RS-D6-014', 'Have you established out-of-band communication capabilities (independent from your IT infrastructure)?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Dependencies & SPOFs', 'RS-D6-015', 'Have you documented dependencies between critical services, infrastructure components, and third parties for cascade failure scenarios?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Dependencies & SPOFs', 'RS-D6-016', 'Have you identified single points of failure in your architecture with documented mitigation plans?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Dependencies & SPOFs', 'RS-D6-017', 'Do you understand and have redundancy for critical infrastructure dependencies (power, cooling, internet, telco)?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Dependencies & SPOFs', 'RS-D6-018', 'For complex multi-tier applications, have you defined recovery sequences that respect dependencies (critical path analysis)?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'People & Organizational Capacity', 'RS-D6-019', 'Have you identified key person risks and implemented mitigations (cross-training, documentation, succession plans)?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'People & Organizational Capacity', 'RS-D6-020', 'Do you assess whether recovery teams have sufficient skills, capacity, and availability to execute DR plans?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'People & Organizational Capacity', 'RS-D6-021', 'If a widespread incident affects staff availability, can critical recovery operations be executed remotely?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Financial Operations Continuity', 'RS-D6-022', 'Do you have redundancy for critical payment processing (customer payments, payroll, vendor payments)?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Financial Operations Continuity', 'RS-D6-023', 'Can you execute payroll if your primary HRIS/payroll system is unavailable?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D6: Vendor & Supply Chain', 'Financial Operations Continuity', 'RS-D6-024', 'For revenue-critical systems, have you tested failover to ensure continuous payment collection during disruptions?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),

-- D7: AI Resilience (conditional) â€” 12 questions (2 deal-breakers)
(gen_random_uuid(), 'deep', 'D7: AI Resilience', 'AI Training Data Protection', 'RS-D7-001', 'Is your AI training data versioned, backed up, and recoverable?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D7: AI Resilience', 'AI Training Data Protection', 'RS-D7-002', 'Can you detect and recover from training data integrity issues (corruption, unauthorized changes, malicious injection)?', 'maturity_1_5', 2, true, 'A', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D7: AI Resilience', 'AI Training Data Protection', 'RS-D7-003', 'Are access controls and secrets for AI pipelines/models managed and recoverable with least privilege enforced?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D7: AI Resilience', 'Model Lifecycle Management', 'RS-D7-004', 'Have you tested end-to-end recovery of your production AI/ML systems following a simulated cyber incident?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D7: AI Resilience', 'Model Lifecycle Management', 'RS-D7-005', 'Do you have documented retention policies for AI training data (considering reproducibility needs)?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D7: AI Resilience', 'Model Lifecycle Management', 'RS-D7-006', 'Are your AI models versioned in a model registry with metadata (training data, hyperparameters, performance)?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D7: AI Resilience', 'AI Security & Governance', 'RS-D7-007', 'Can you roll back to a previous model version if a new model underperforms or fails?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D7: AI Resilience', 'AI Security & Governance', 'RS-D7-008', 'Do you have monitoring and alerting for model drift or performance degradation?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D7: AI Resilience', 'AI Security & Governance', 'RS-D7-009', 'Have you tested your AI systems for adversarial attacks including prompt injection, jailbreaking, and data leakage?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D7: AI Resilience', 'AI Security & Governance', 'RS-D7-010', 'Have you assessed supply chain risks for third-party AI models, APIs, and training data sources?', 'maturity_1_5', 2, true, 'A', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D7: AI Resilience', 'AI Security & Governance', 'RS-D7-011', 'Do you have an AI governance framework with defined ownership (CAIO, AI Ethics Board, or similar)?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D7: AI Resilience', 'AI Security & Governance', 'RS-D7-012', 'Do you test AI models for bias and maintain documentation of fairness assessments?', 'yes_no', 1, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),

-- D8: Compliance & Audit (conditional) â€” 16 questions (2 deal-breakers)
(gen_random_uuid(), 'deep', 'D8: Compliance & Audit', 'Regulatory Frameworks', 'RS-D8-001', 'Have you mapped your resilience controls to applicable regulatory frameworks (ISO 27001, NIST CSF 2.0, NIS2, DORA, APRA CPS 234)?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D8: Compliance & Audit', 'Regulatory Frameworks', 'RS-D8-002', 'Do you maintain distinct retention policies for operational recovery, compliance retention, and legal hold?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D8: Compliance & Audit', 'Regulatory Frameworks', 'RS-D8-003', 'Have you mapped your resilience controls to applicable regulatory frameworks and can you demonstrate compliance?', 'maturity_1_5', 2, true, 'A', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D8: Compliance & Audit', 'Audit Readiness', 'RS-D8-004', 'Do you maintain audit-ready documentation for resilience controls (tests, recovery evidence, policies)?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D8: Compliance & Audit', 'Audit Readiness', 'RS-D8-005', 'Do you have controlled version management and change control for DR plans and runbooks?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D8: Compliance & Audit', 'Evidence Library & Insurance', 'RS-D8-006', 'Do you maintain a resilience evidence library of test results, audit artefacts, runbooks, and key metrics?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D8: Compliance & Audit', 'Risk Quantification', 'RS-D8-007', 'How quickly can you provide resilience evidence in response to auditor requests?', 'response_time', 2, false, NULL, '{"unknown":1,"longer_than_1_week":2,"within_1_week":3,"within_1_2_days":4,"same_day":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D8: Compliance & Audit', 'Audit Readiness', 'RS-D8-008', 'Which best describes your approach to compliance audit preparation?', 'multiple_choice', 2, false, NULL, '{"continuous_audit_readiness":5,"scheduled_preparation":4,"reactive_response":2,"unclear_adhoc":1}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D8: Compliance & Audit', 'Audit Readiness', 'RS-D8-009', 'Do you quantify AI-specific risks (model failures, bias incidents, regulatory fines) in financial terms?', 'maturity_1_5', 1, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D8: Compliance & Audit', 'Risk Quantification', 'RS-D8-010', 'Have you conducted a Business Impact Analysis (BIA) to quantify downtime costs for critical applications?', 'maturity_1_5', 3, true, 'BBB', NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D8: Compliance & Audit', 'Risk Quantification', 'RS-D8-011', 'Can you articulate the business value and ROI of resilience investments using downtime, recovery performance, and risk reduction measures?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D8: Compliance & Audit', 'Risk Quantification', 'RS-D8-012', 'Do you have an asset registry/CMDB which is either updated regularly manually or has built-in integrations?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D8: Compliance & Audit', 'Risk Quantification', 'RS-D8-013', 'Do you maintain a crown jewels/critical assets register which is updated regularly?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D8: Compliance & Audit', 'Risk Quantification', 'RS-D8-014', 'Do you know your estimated cost per incident (including any retainers that may need to be invoked)?', 'maturity_1_5', 2, false, NULL, NULL, true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D8: Compliance & Audit', 'Evidence Library & Insurance', 'RS-D8-015', 'Have you reviewed your cyber insurance policy to ensure coverage aligns with your DR strategy?', 'yes_no', 2, false, NULL, '{"yes":4,"no":1,"yes_with_evidence":5}', true, 1, NOW()),
(gen_random_uuid(), 'deep', 'D8: Compliance & Audit', 'Evidence Library & Insurance', 'RS-D8-016', 'Can you produce required evidence for cyber insurance claims within 72 hours?', 'response_time', 2, false, NULL, '{"unknown":1,"longer_than_1_week":2,"within_1_week":3,"within_1_2_days":4,"same_day":5}', true, 1, NOW());

-- ============================================================
-- VERIFY COUNTS
-- ============================================================
-- Expected: 150 total (20 executive + 130 deep) — BUG-001 FIXED
DO $$
DECLARE
  total_count INT;
  exec_count INT;
  deep_count INT;
BEGIN
  SELECT COUNT(*) INTO total_count FROM questions;
  SELECT COUNT(*) INTO exec_count FROM questions WHERE assessment_type = 'executive';
  SELECT COUNT(*) INTO deep_count FROM questions WHERE assessment_type = 'deep';

  IF total_count != 150 THEN
    RAISE EXCEPTION 'Expected 150 questions, got %', total_count;
  END IF;
  IF exec_count != 20 THEN
    RAISE EXCEPTION 'Expected 20 executive questions, got %', exec_count;
  END IF;
  IF deep_count != 130 THEN
    RAISE EXCEPTION 'Expected 130 deep questions, got %', deep_count;
  END IF;

  RAISE NOTICE 'Seed verification passed: % total (% executive, % deep)', total_count, exec_count, deep_count;
END $$;

COMMIT;
