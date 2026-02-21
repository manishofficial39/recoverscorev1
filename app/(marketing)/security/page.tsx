import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Security — RecoverScore',
  description: 'How RecoverScore protects your assessment data.',
};

export default function SecurityPage() {
  return (
    <article className="prose prose-invert prose-sm max-w-none">
      <h1>Security</h1>
      <p className="text-gray-400">How we protect your data</p>

      <h2>Infrastructure</h2>
      <p>RecoverScore is hosted on Vercel (frontend) and Supabase (database, auth). Both providers maintain SOC 2 Type II compliance. All data resides in SOC 2 certified data centers with physical security controls, redundant power, and environmental monitoring.</p>

      <h2>Encryption</h2>
      <p>All data is encrypted in transit using TLS 1.3. Database storage uses AES-256 encryption at rest. Authentication tokens are signed and rotated automatically.</p>

      <h2>Multi-Tenant Isolation</h2>
      <p>Row-Level Security (RLS) policies enforce strict tenant isolation at the PostgreSQL layer. Every database query is scoped to the authenticated user&rsquo;s company. Cross-tenant data access is architecturally impossible &mdash; not just prevented by application logic, but enforced by the database engine itself.</p>

      <h2>Authentication</h2>
      <p>Authentication is managed by Supabase Auth, supporting email/password and magic link methods. Passwords are hashed using bcrypt. Session tokens refresh automatically on every request via middleware.</p>

      <h2>Audit Integrity</h2>
      <p>The scores table is INSERT-ONLY. No application user, including administrators, can modify or delete historical score records through the platform. This is enforced by both database triggers and RLS policies, providing an immutable audit trail for compliance and insurance evidence.</p>

      <h2>AI Data Handling</h2>
      <p>AI verification uses Anthropic&rsquo;s Claude API. Per Anthropic&rsquo;s data policy, API submissions are not used for model training and are not retained beyond the request lifecycle. Only remediation-specific context is sent &mdash; never full assessment datasets.</p>

      <h2>GDPR Compliance</h2>
      <p>Full self-service data deletion with 30-day cooling-off period. CASCADE DELETE ensures complete removal of all associated data. Audit logs record all deletion requests and cancellations.</p>

      <h2>Reporting</h2>
      <p>Report security concerns to <a href="mailto:security@recoverscore.com" className="text-rs-teal">security@recoverscore.com</a>.</p>
    </article>
  );
}
