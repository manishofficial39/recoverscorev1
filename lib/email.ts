import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM_EMAIL = process.env.FROM_EMAIL || 'noreply@recoverscore.com';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://app.recoverscore.com';

// ---- Template 1: Team Invitation (US-007) ----

export async function sendTeamInvitation(params: {
  to: string;
  inviterName: string;
  companyName: string;
  role: string;
  assignedDomains: string;
  magicLink: string;
  expiryHours: number;
}) {
  return resend.emails.send({
    from: `RecoverScore <${FROM_EMAIL}>`,
    to: params.to,
    subject: `${params.inviterName} invited you to ${params.companyName}'s RecoverScore assessment`,
    html: getInvitationHtml(params),
  });
}

// ---- Template 2: Assessment Completion ----

export async function sendAssessmentCompletion(params: {
  to: string;
  adminName: string;
  companyName: string;
  assessmentType: string;
  overallRating: string;
  overallMaturity: string;
  dealBreakersCount: number;
  topGaps: string[];
}) {
  return resend.emails.send({
    from: `RecoverScore <${FROM_EMAIL}>`,
    to: params.to,
    subject: `Your ${params.assessmentType} assessment is complete — Rated ${params.overallRating}`,
    html: getCompletionHtml(params),
  });
}

// ---- Template 3: AI Verification Result (US-022) ----

export async function sendVerificationResult(params: {
  to: string;
  userName: string;
  questionText: string;
  verificationOutcome: 'VERIFIED' | 'NEEDS_MORE_INFO' | 'INSUFFICIENT';
  aiFeedback: string;
  remediationId: string;
  roundNumber: number;
  newMaturity?: number;
  oldMaturity?: number;
}) {
  const outcomeColors: Record<string, string> = {
    VERIFIED: '#16A34A',
    NEEDS_MORE_INFO: '#CA8A04',
    INSUFFICIENT: '#DC2626',
  };

  return resend.emails.send({
    from: `RecoverScore <${FROM_EMAIL}>`,
    to: params.to,
    subject: `Verification ${params.verificationOutcome.replace(/_/g, ' ')} — Round ${params.roundNumber}`,
    html: getVerificationHtml({ ...params, outcomeColor: outcomeColors[params.verificationOutcome] || '#6B7280' }),
  });
}

// ---- Template 4: GDPR Deletion Confirmation (US-028) ----

export async function sendDeletionConfirmation(params: {
  to: string;
  adminName: string;
  companyName: string;
  deletionDate: string;
  cancelLink: string;
  coolingOffDays: number;
}) {
  return resend.emails.send({
    from: `RecoverScore <${FROM_EMAIL}>`,
    to: params.to,
    subject: `Data deletion scheduled for ${params.companyName} — ${params.coolingOffDays}-day cooling-off period`,
    html: getDeletionHtml(params),
  });
}

// ============================================================
// HTML Generators (inline CSS for email client compatibility)
// ============================================================

function emailWrapper(body: string): string {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:40px 20px;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;">
<tr><td style="background:#1B3A5C;padding:32px 40px;">
  <span style="color:#ffffff;font-size:24px;font-weight:bold;">RecoverScore</span>
</td></tr>
<tr><td style="padding:40px;">
${body}
</td></tr>
<tr><td style="background:#f9fafb;padding:20px 40px;border-top:1px solid #e5e7eb;">
  <p style="color:#9ca3af;font-size:12px;margin:0;text-align:center;">
    RecoverScore — The Credit Rating System for Ransomware Recoverability<br>
    <a href="${APP_URL}/privacy" style="color:#9ca3af;">Privacy Policy</a>
  </p>
</td></tr>
</table>
</td></tr>
</table>
</body></html>`;
}

function ctaButton(href: string, label: string, color = '#0D9488'): string {
  return `<table cellpadding="0" cellspacing="0" style="margin:24px auto 0;">
<tr><td style="background:${color};border-radius:6px;padding:14px 32px;">
  <a href="${href}" style="color:#ffffff;text-decoration:none;font-size:16px;font-weight:bold;">${label}</a>
</td></tr></table>`;
}

function getInvitationHtml(p: Parameters<typeof sendTeamInvitation>[0]): string {
  return emailWrapper(`
<p style="color:#1F2937;font-size:16px;line-height:1.6;margin:0 0 20px;">
  ${p.inviterName} has invited you to contribute to <strong>${p.companyName}</strong>'s ransomware recovery readiness assessment on RecoverScore.
</p>
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f0fdfa;border-left:4px solid #0D9488;border-radius:4px;margin:20px 0;">
<tr><td style="padding:16px 20px;">
  <p style="color:#1F2937;font-size:14px;margin:0 0 8px;"><strong>Your role:</strong> ${p.role}</p>
  <p style="color:#1F2937;font-size:14px;margin:0;"><strong>Assigned domains:</strong> ${p.assignedDomains}</p>
</td></tr></table>
<p style="color:#1F2937;font-size:16px;line-height:1.6;margin:0 0 24px;">
  You'll answer questions specific to your area of expertise. Typical time: 20-40 minutes.
</p>
${ctaButton(p.magicLink, 'Accept Invitation & Start')}
<p style="color:#6B7280;font-size:13px;line-height:1.5;margin:24px 0 0;text-align:center;">
  This link expires in ${p.expiryHours} hours.
</p>`);
}

function getCompletionHtml(p: Parameters<typeof sendAssessmentCompletion>[0]): string {
  const gapRows = p.topGaps
    .slice(0, 3)
    .map((g, i) => `<tr><td style="padding:8px 12px;background:#f3f4f6;border-radius:4px;"><span style="color:#1F2937;font-size:14px;">${i + 1}. ${g}</span></td></tr><tr><td style="height:4px;"></td></tr>`)
    .join('');

  const dealBreakerBlock = p.dealBreakersCount > 0
    ? `<table width="100%" cellpadding="0" cellspacing="0" style="background:#FFEBEE;border-left:4px solid #DC2626;border-radius:4px;margin:20px 0;">
<tr><td style="padding:16px 20px;">
  <p style="color:#DC2626;font-size:14px;font-weight:bold;margin:0 0 4px;">${p.dealBreakersCount} Deal-Breaker(s) Active</p>
  <p style="color:#1F2937;font-size:14px;margin:0;">Critical gaps are limiting your maximum achievable rating.</p>
</td></tr></table>`
    : '';

  return emailWrapper(`
<p style="color:#1F2937;font-size:16px;line-height:1.6;margin:0 0 20px;">
  ${p.adminName}, your ${p.assessmentType} assessment for <strong>${p.companyName}</strong> is complete.
</p>
<table width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;">
<tr><td align="center">
  <table cellpadding="0" cellspacing="0" style="border:3px solid #1B3A5C;border-radius:12px;overflow:hidden;">
  <tr><td style="background:#1B3A5C;padding:20px 40px;" align="center">
    <span style="color:#ffffff;font-size:48px;font-weight:bold;">${p.overallRating}</span>
  </td></tr>
  <tr><td style="padding:12px 40px;background:#f9fafb;" align="center">
    <span style="color:#6B7280;font-size:14px;">Maturity Score: ${p.overallMaturity} / 5.00</span>
  </td></tr></table>
</td></tr></table>
${dealBreakerBlock}
<p style="color:#1F2937;font-size:15px;font-weight:bold;margin:24px 0 12px;">Top Gaps Identified:</p>
<table width="100%" cellpadding="0" cellspacing="0">${gapRows}</table>
${ctaButton(`${APP_URL}/dashboard`, 'View Full Dashboard')}`);
}

function getVerificationHtml(p: Parameters<typeof sendVerificationResult>[0] & { outcomeColor: string }): string {
  const scoreBlock = p.verificationOutcome === 'VERIFIED' && p.newMaturity !== undefined
    ? `<table width="100%" cellpadding="0" cellspacing="0" style="background:#E8F5E9;border-left:4px solid #16A34A;border-radius:4px;margin:20px 0;">
<tr><td style="padding:16px 20px;">
  <p style="color:#16A34A;font-size:14px;font-weight:bold;margin:0 0 4px;">Score Updated</p>
  <p style="color:#1F2937;font-size:14px;margin:0;">Domain maturity: ${p.oldMaturity} → ${p.newMaturity}</p>
</td></tr></table>`
    : '';

  return emailWrapper(`
<p style="color:#1F2937;font-size:16px;line-height:1.6;margin:0 0 20px;">
  ${p.userName}, your remediation verification (Round ${p.roundNumber}) has been processed.
</p>
<table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;">
<tr><td style="padding:16px 20px;border-radius:6px;background:${p.outcomeColor};text-align:center;">
  <span style="color:#ffffff;font-size:18px;font-weight:bold;">${p.verificationOutcome.replace(/_/g, ' ')}</span>
</td></tr></table>
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border-radius:4px;margin:20px 0;">
<tr><td style="padding:16px 20px;">
  <p style="color:#6B7280;font-size:12px;text-transform:uppercase;margin:0 0 8px;">Assessment Question</p>
  <p style="color:#1F2937;font-size:14px;margin:0;">${p.questionText}</p>
</td></tr></table>
<p style="color:#1F2937;font-size:15px;font-weight:bold;margin:20px 0 8px;">AI Assessment:</p>
<p style="color:#1F2937;font-size:14px;line-height:1.6;margin:0 0 20px;">${p.aiFeedback}</p>
${scoreBlock}
${ctaButton(`${APP_URL}/remediations/${p.remediationId}`, 'View Remediation Details')}`);
}

function getDeletionHtml(p: Parameters<typeof sendDeletionConfirmation>[0]): string {
  return emailWrapper(`
<p style="color:#1F2937;font-size:16px;line-height:1.6;margin:0 0 20px;">
  ${p.adminName}, we've received your request to delete the <strong>${p.companyName}</strong> account and all associated data from RecoverScore.
</p>
<table width="100%" cellpadding="0" cellspacing="0" style="background:#FFF3E0;border-left:4px solid #EA580C;border-radius:4px;margin:20px 0;">
<tr><td style="padding:16px 20px;">
  <p style="color:#EA580C;font-size:14px;font-weight:bold;margin:0 0 8px;">${p.coolingOffDays}-Day Cooling-Off Period</p>
  <p style="color:#1F2937;font-size:14px;line-height:1.5;margin:0;">
    Your account has been deactivated but your data is preserved for ${p.coolingOffDays} days. Cancel anytime during this period.
  </p>
</td></tr></table>
<p style="color:#1F2937;font-size:14px;line-height:1.8;margin:0 0 20px;">
  On <strong>${p.deletionDate}</strong>, all data will be permanently and irreversibly deleted, including all team member accounts.
</p>
${ctaButton(p.cancelLink, 'Cancel Deletion & Restore Account', '#EA580C')}
<p style="color:#6B7280;font-size:13px;line-height:1.5;margin:24px 0 0;text-align:center;">
  If you did not request this deletion, contact <a href="mailto:support@recoverscore.com" style="color:#0D9488;">support@recoverscore.com</a> immediately.
</p>`);
}
