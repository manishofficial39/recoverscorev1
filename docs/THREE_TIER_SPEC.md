# RecoverScore Three-Tier Assessment Architecture

## Decision Record

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Executive 20Q gating | Lightweight capture (name, email, company, industry, size, partner) — no password | Reduces friction while capturing lead data |
| Workshop 60 source | Curated subset of existing 130 deep questions | Scores comparable across tiers |
| Code system | Build — access_codes table + code entry UI + admin page | Core monetization gate |
| Free tier protection | Cloudflare Turnstile + IP rate limit + honeypot | Zero user friction |
| Assessment expiry | Workshop: 48h from code issue. Full: 72h from code issue. Hard cutoff. | Once expired, assessment locks (partial data preserved read-only) |
| Reassessment | Manual only — requires new code from admin | Each assessment costs delivery effort |
| AssessmentID format | `RS-{E|W|F}-{YYYYMMDD}-{4CHAR}` visible to all parties | Reference number for all conversations |
| Partner name | Captured on all tiers | Channel attribution |

---

## Tier Overview

| | Executive 20Q | Workshop 60 | Full Assessment 115+ |
|---|---|---|---|
| **Purpose** | Lead gen hook | Facilitated paid engagement | Comprehensive diagnostic |
| **Questions** | 20 scenario-based | 60 curated from deep pool | 115+ across 6-8 domains |
| **Gating** | Open (Turnstile protected) | Access code (48h expiry) | Access code (72h expiry) |
| **Auth** | None — lightweight participant record | Code entry → participant record | Code entry → participant record |
| **Info captured** | Name, email, company, industry, size, partner | Name, email, company, industry, size, partner | Name, email, company, industry, size, partner |
| **Assessment window** | Single session (no save/resume) | 48h from code entry | 72h from code entry |
| **Output** | AAA-to-D rating + domain summary | Per-pillar scores + rating + remediation summary | Full rating + remediations + AI verification |
| **Reassessment** | Unlimited self-serve | New code required | New code required |
| **AI verification** | No | No | Yes |
| **Cost to operator** | ~$0 (no API calls) | ~$0 (no API calls) | ~$0.01-0.10 per AI verification round |

---

## Data Model Changes

### New Table: `participants`

Lightweight user records. No Supabase auth. No password.

```sql
participants (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT NOT NULL,
  full_name       TEXT NOT NULL,
  company_name    TEXT NOT NULL,
  industry        TEXT,
  employee_count  TEXT,
  partner_name    TEXT,
  access_code_id  UUID REFERENCES access_codes(id),  -- NULL for executive (open)
  ip_address      TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
)
```

### New Table: `access_codes`

```sql
access_codes (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code              TEXT UNIQUE NOT NULL,          -- 6-char alphanumeric, uppercase
  assessment_type   TEXT NOT NULL CHECK (assessment_type IN ('workshop_60', 'full_115')),
  company_label     TEXT NOT NULL,                 -- Client/cohort name for admin reference
  partner_name      TEXT,                          -- Partner who requested this code
  max_participants  INT NOT NULL DEFAULT 30,       -- Workshop: ~30, Full: 1-5
  activated_count   INT NOT NULL DEFAULT 0,        -- How many have used this code
  expires_at        TIMESTAMPTZ NOT NULL,          -- 48h or 72h from creation
  revoked_at        TIMESTAMPTZ,                   -- NULL unless manually revoked
  created_by        UUID REFERENCES users(id),     -- Admin who generated it
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  notes             TEXT                           -- Admin notes
)

-- Computed status via view or application logic:
-- 'active':    NOW() < expires_at AND revoked_at IS NULL AND activated_count < max_participants
-- 'expired':   NOW() >= expires_at
-- 'revoked':   revoked_at IS NOT NULL
-- 'exhausted': activated_count >= max_participants
```

### Modified Table: `assessments`

Add columns:

```sql
ALTER TABLE assessments ADD COLUMN participant_id UUID REFERENCES participants(id);
ALTER TABLE assessments ADD COLUMN access_code_id UUID REFERENCES access_codes(id);
ALTER TABLE assessments ADD COLUMN assessment_display_id TEXT UNIQUE;  -- RS-E-20260218-A3K7
ALTER TABLE assessments ADD COLUMN expires_at TIMESTAMPTZ;            -- Hard deadline
ALTER TABLE assessments ADD COLUMN locked_at TIMESTAMPTZ;             -- Set when expired
ALTER TABLE assessments ALTER COLUMN assessment_type SET DATA TYPE TEXT;
-- assessment_type now: 'executive', 'workshop_60', 'full_115' (was 'executive', 'deep')
```

### AssessmentID Generation

Format: `RS-{TYPE}-{DATE}-{RANDOM}`

| Type | Prefix |
|------|--------|
| Executive 20Q | RS-E |
| Workshop 60 | RS-W |
| Full 115 | RS-F |

Example: `RS-W-20260218-K7M2`

Random portion: 4-char uppercase alphanumeric (excluding ambiguous chars: 0/O, 1/I/L).
Alphabet: `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (30 chars → 810,000 combinations per type per day).

### Workshop Question Tagging

Add column to `questions`:

```sql
ALTER TABLE questions ADD COLUMN include_in_workshop BOOLEAN DEFAULT FALSE;
```

Then tag ~60 of the existing 130 deep questions. Selection criteria:
- Highest-weight questions per domain
- All deal-breaker questions included
- ~8-9 per domain (D1-D6 mandatory, D7-D8 conditional)
- Prioritize questions that surface the biggest gaps

---

## Access Code Flow

### Admin generates code:

```
POST /api/admin/codes
{
  assessment_type: "workshop_60" | "full_115",
  company_label: "Acme Corp - Feb 2026 Cohort",
  partner_name: "CRSE Partner ABC",
  max_participants: 30,
  notes: "Workshop scheduled for Feb 20"
}
→ Returns: { code: "K7M2X9", expires_at: "2026-02-20T14:30:00Z", ... }
```

Expiry auto-calculated: workshop = NOW() + 48h, full = NOW() + 72h.

### Participant enters code:

```
/assess → Enter access code → Validate → Info capture form → Start assessment
```

Validation checks:
1. Code exists
2. `NOW() < expires_at`
3. `revoked_at IS NULL`
4. `activated_count < max_participants`

If all pass: increment `activated_count`, create participant, create assessment with `expires_at` = code's `expires_at`.

### Assessment expiry:

When `NOW() >= assessment.expires_at`:
- Assessment status set to `locked`
- Partial responses preserved (read-only)
- Participant sees: "This assessment has expired. Contact your facilitator for a new access code."
- No scoring if incomplete

---

## Executive 20Q Flow (Redesigned)

No auth. No code. Public access with abuse protection.

```
/ (landing page) → "Take Free Assessment" → /assess/executive

/assess/executive:
1. Info capture form (name, email, company, industry, size, partner name)
   - Turnstile widget (invisible)
   - Honeypot hidden field
   - Server validates Turnstile token + rate limit check
2. On submit: create participant record → create assessment → start questions
3. 20 questions (same flow as current ExecutiveAssessment)
4. Score calculation (local, no API cost)
5. Rating reveal with AssessmentID displayed
6. "Save results to email" option → sends results via Resend
```

Rate limiting: 5 assessment starts per IP per hour. Uses in-memory store (Vercel edge) or Supabase check.

---

## Workshop 60 Flow

```
/assess → Enter 6-char code → Validate → Info capture form → Start assessment

Assessment UI:
- 7 pillars displayed as sidebar navigation (same pattern as DeepAssessment)
- ~8-9 questions per pillar
- Progress tracked per pillar
- 48-hour countdown visible in header
- Auto-save on each answer
- "Calculate Rating" when all 60 answered

Result:
- AAA-to-D rating with per-pillar breakdown
- AssessmentID (RS-W-...) displayed prominently
- Remediation summary (gaps auto-generated)
- No AI verification (reserved for full tier)
```

---

## Full Assessment 115 Flow

Same as current DeepAssessment but:
- Entry via access code (not Supabase auth)
- 72-hour expiry countdown in header
- AssessmentID displayed
- AI verification available on remediations
- Technology profile gate still applies (D7/D8 conditional)

---

## Admin Panel

New route: `/admin` (Supabase auth required, company_admin role)

### Code Management (`/admin/codes`)

| Action | UI |
|--------|-----|
| Generate code | Form: type, company label, partner name, max participants, notes |
| View active codes | Table: code, type, company, expires_at, usage count, status |
| Revoke code | Button per row → sets revoked_at |
| Regenerate | Creates new code, revokes old one |

### Assessment Results (`/admin/results`)

| Column | Source |
|--------|--------|
| AssessmentID | `RS-W-20260218-K7M2` |
| Participant | Name + email |
| Company | From info capture |
| Partner | From info capture or code |
| Type | Executive / Workshop / Full |
| Rating | AAA-to-D |
| Status | In progress / Complete / Expired / Locked |
| Completed at | Timestamp |

Filterable by: type, partner, company, date range, rating.

---

## File Impact Summary

### New files:
- `supabase/migrations/013_three_tier.sql` — participants, access_codes, assessment changes
- `supabase/migrations/014_workshop_questions.sql` — tag 60 questions
- `app/assess/page.tsx` — Code entry gateway
- `app/assess/executive/page.tsx` — Rewrite: no auth, info capture first
- `app/assess/workshop/page.tsx` — Workshop assessment page
- `app/assess/full/page.tsx` — Full assessment (replaces deep)
- `app/admin/layout.tsx` — Admin layout (auth guard)
- `app/admin/codes/page.tsx` — Code management
- `app/admin/results/page.tsx` — Assessment results viewer
- `app/api/admin/codes/route.ts` — Code CRUD API
- `app/api/assess/start/route.ts` — Participant + assessment creation
- `app/api/assess/validate-code/route.ts` — Code validation
- `components/InfoCaptureForm.tsx` — Shared participant info form
- `components/CodeEntry.tsx` — Access code input
- `components/ExpiryCountdown.tsx` — Assessment deadline timer
- `components/WorkshopAssessment.tsx` — Workshop 60 assessment UI
- `lib/assessment-id.ts` — AssessmentID generation
- `lib/turnstile.ts` — Cloudflare Turnstile verification
- `lib/rate-limit.ts` — IP rate limiting

### Modified files:
- `app/(app)/layout.tsx` — Admin route handling
- `components/ExecutiveAssessment.tsx` — Remove auth dependency
- `middleware.ts` — Allow public /assess routes
- `app/globals.css` — Countdown timer styles
