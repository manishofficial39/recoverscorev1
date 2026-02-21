import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy — RecoverScore',
  description: 'How RecoverScore collects, uses, and protects your data.',
};

export default function PrivacyPolicyPage() {
  return (
    <article className="prose prose-invert prose-sm max-w-none">
      <h1>Privacy Policy</h1>
      <p className="text-gray-400">Last updated: February 2026</p>

      <h2>1. Information We Collect</h2>
      <p>RecoverScore collects the minimum information necessary to deliver our ransomware recovery readiness assessment service:</p>
      <p><strong>Account Information:</strong> Name, email address, company name, industry, and employee count range provided during registration.</p>
      <p><strong>Assessment Data:</strong> Responses to assessment questions, maturity scores, remediation notes, and AI verification conversations.</p>
      <p><strong>Usage Data:</strong> Page views, feature usage, and session duration for service improvement. No advertising trackers.</p>

      <h2>2. How We Use Your Data</h2>
      <p>Your data is used exclusively to calculate your recovery readiness rating, generate remediation recommendations, track score improvements over time, and deliver email notifications you have opted into. We never sell, share, or monetize individual company assessment data.</p>

      <h2>3. Multi-Tenant Isolation</h2>
      <p>All data is isolated at the company level using Row-Level Security (RLS) policies enforced at the database layer. No user or API request can access another company&rsquo;s data. This is enforced programmatically and cannot be overridden.</p>

      <h2>4. Data Retention &amp; Deletion (GDPR)</h2>
      <p>Company administrators can request complete data deletion at any time via Settings. Upon request, a 30-day cooling-off period begins during which the account is deactivated but data is preserved. After 30 days, all company data &mdash; including assessments, scores, remediations, and user profiles &mdash; is permanently and irreversibly deleted via CASCADE DELETE. Deletion can be cancelled during the cooling-off period.</p>

      <h2>5. Data Processing</h2>
      <p>Assessment data is processed by our scoring engine and, when AI verification is used, by Anthropic&rsquo;s Claude API. Anthropic does not retain or train on data submitted through their API. No assessment data is shared with any other third party.</p>

      <h2>6. Security</h2>
      <p>All data is encrypted in transit (TLS 1.3) and at rest (AES-256). Authentication is managed via Supabase Auth with support for magic links and email/password. The scores table is INSERT-ONLY &mdash; historical ratings cannot be modified or deleted through the application layer, ensuring audit integrity.</p>

      <h2>7. Your Rights</h2>
      <p>Under GDPR, you have the right to access, rectify, port, and delete your personal data. Contact <a href="mailto:privacy@recoverscore.com" className="text-rs-teal">privacy@recoverscore.com</a> or use the self-service deletion feature in Settings.</p>

      <h2>8. Contact</h2>
      <p>For privacy inquiries: <a href="mailto:privacy@recoverscore.com" className="text-rs-teal">privacy@recoverscore.com</a></p>
    </article>
  );
}
