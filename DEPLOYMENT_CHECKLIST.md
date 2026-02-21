# RecoverScore — Production Deployment Checklist

## Domain & DNS
- [ ] `recoverscore.com` registered
- [ ] DNS configured to Vercel (CNAME or A records)
- [ ] SSL certificate active on custom domain (auto via Vercel)
- [ ] `www.recoverscore.com` redirects to `recoverscore.com`

## Supabase (Production Project)
- [ ] Create **separate** Supabase project for production (not dev)
- [ ] Execute all 12 migrations in order (001 through 012)
- [ ] Run 010_seed_questions.sql — verify 150 questions loaded (BUG-001 fixed)
- [ ] Verify DO block assertion passes: 20 executive + 130 deep = 150 total
- [ ] Enable RLS on all tables (should be ON from migrations)
- [ ] Test cross-tenant access fails (query as user A, attempt access to company B data)
- [ ] Test INSERT-ONLY enforcement on scores table (UPDATE/DELETE should fail)
- [ ] Configure Auth: enable email/password + magic link providers
- [ ] Set Auth callback URL: `https://recoverscore.com/auth/callback`
- [ ] Set Auth redirect URLs: `https://recoverscore.com/**`
- [ ] Enable email confirmations in Auth settings

## Vercel
- [ ] Create Vercel project linked to Git repository
- [ ] Set framework preset to Next.js
- [ ] Configure region: `syd1` (APAC primary) or adjust per target market
- [ ] Set all environment variables (see .env.production.example):
  - [ ] `NEXT_PUBLIC_SUPABASE_URL`
  - [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - [ ] `SUPABASE_SERVICE_ROLE_KEY`
  - [ ] `ANTHROPIC_API_KEY`
  - [ ] `RESEND_API_KEY`
  - [ ] `FROM_EMAIL`
  - [ ] `NEXT_PUBLIC_APP_URL` = `https://recoverscore.com`
  - [ ] `CRON_SECRET` (random 32+ char string)
- [ ] Verify build succeeds without errors
- [ ] Verify `vercel.json` security headers are applied (check response headers)

## Email (Resend)
- [ ] Resend account created
- [ ] Domain `recoverscore.com` verified in Resend (DNS records)
- [ ] SPF, DKIM, DMARC records configured
- [ ] Test all 4 email templates:
  - [ ] Team invitation
  - [ ] Assessment completion
  - [ ] AI verification result
  - [ ] GDPR deletion confirmation

## Anthropic API
- [ ] API key created with appropriate rate limits
- [ ] Test `/api/verify` endpoint with sample remediation
- [ ] Verify Claude Sonnet model string: `claude-sonnet-4-20250514`

## Functional Verification
- [ ] Register new account (email + company creation)
- [ ] Complete Executive 20Q assessment (all 20 questions)
- [ ] Verify score calculation and rating display
- [ ] Verify deal-breaker ceiling logic (score low on a DB question)
- [ ] Start Deep Assessment with technology profile selection
- [ ] Verify D7/D8 conditional domains work correctly
- [ ] Submit a remediation for AI verification
- [ ] Verify multi-round AI conversation (up to 3 rounds)
- [ ] Verify force-accept as company_admin
- [ ] Invite team member, verify email delivery and magic link
- [ ] Change team member role
- [ ] Remove team member
- [ ] Request GDPR deletion, verify cooling-off state
- [ ] Cancel GDPR deletion, verify account restoration
- [ ] Verify GDPR cron job (`/api/cron/gdpr-cleanup`) runs with CRON_SECRET

## Security Verification
- [ ] RLS: Authenticated user cannot access another company's data
- [ ] RLS: Unauthenticated requests return 401
- [ ] Scores table: UPDATE/DELETE via Supabase client fails
- [ ] Team limit: 21st user creation fails (DR-018)
- [ ] AI verification: 4th round auto-accepts (DR-019)
- [ ] GDPR: Deletion after cooling-off cascades all data
- [ ] Security headers: X-Frame-Options, HSTS, CSP all present
- [ ] No sensitive data in client-side JavaScript bundles

## SEO & Analytics
- [ ] OG image (`/public/og.png`) created — 1200×630px
- [ ] Sitemap accessible at `/sitemap.xml`
- [ ] robots.txt blocks authenticated routes
- [ ] Google Search Console verified
- [ ] Analytics configured (if applicable — no ad trackers)

## Monitoring
- [ ] Vercel error monitoring enabled
- [ ] Supabase dashboard monitoring configured
- [ ] Set up alerts for: 500 errors, auth failures, cron job failures
- [ ] Log rotation configured for audit_log table

## Post-Launch
- [ ] Verify landing page renders correctly on mobile
- [ ] Test registration flow on mobile
- [ ] Run Lighthouse audit (target: Performance 90+, Accessibility 95+)
- [ ] Submit sitemap to Google Search Console
- [ ] Monitor first 24 hours for errors
