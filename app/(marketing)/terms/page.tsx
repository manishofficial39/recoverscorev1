import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service — RecoverScore',
  description: 'Terms governing use of the RecoverScore platform.',
};

export default function TermsPage() {
  return (
    <article className="prose prose-invert prose-sm max-w-none">
      <h1>Terms of Service</h1>
      <p className="text-gray-400">Last updated: February 2026</p>

      <h2>1. Service Description</h2>
      <p>RecoverScore provides a ransomware recovery readiness assessment platform. The service includes scenario-based questionnaires, maturity scoring, remediation tracking, and AI-assisted verification. RecoverScore is an assessment tool, not a security product, and does not provide security monitoring, incident response, or data protection services.</p>

      <h2>2. Assessment Limitations</h2>
      <p>RecoverScore ratings reflect self-reported assessment responses and are not a guarantee of actual recovery capability. Ratings are based on the information provided and the methodology described in our documentation. A high rating does not guarantee successful recovery from a ransomware incident. Organizations should validate findings through actual recovery testing.</p>

      <h2>3. Account Responsibilities</h2>
      <p>Each company account supports up to 20 users. The company administrator is responsible for managing team access and ensuring assessment responses are accurate. Accounts are for a single legal entity; sharing accounts across organizations is prohibited.</p>

      <h2>4. Data Ownership</h2>
      <p>You retain ownership of all assessment data you provide. RecoverScore retains a license to process this data solely for delivering the service. We do not use individual company data for benchmarking, marketing, or any purpose beyond service delivery without explicit consent.</p>

      <h2>5. Pricing &amp; Payment</h2>
      <p>The Executive Assessment (20Q) is free. Deep Assessment and continuous tracking require a paid subscription. Pricing is per-organization, not per-seat. Current pricing tiers: Starter ($6,000&ndash;$12,000/yr), Professional ($12,000&ndash;$24,000/yr), Enterprise ($24,000&ndash;$48,000/yr).</p>

      <h2>6. Score Immutability</h2>
      <p>All calculated scores are INSERT-ONLY records. Historical ratings cannot be modified or deleted through the application. This ensures audit integrity for compliance and insurance purposes. GDPR deletion requests remove all data including score history.</p>

      <h2>7. AI Verification</h2>
      <p>AI-assisted verification uses Anthropic&rsquo;s Claude to evaluate remediation claims. AI assessments are advisory and do not constitute professional audit opinions. Maximum 3 verification rounds per remediation item; items are auto-accepted after 3 rounds. Company administrators may force-accept remediations at any time.</p>

      <h2>8. Termination</h2>
      <p>Either party may terminate. Upon termination, the 30-day GDPR deletion cooling-off period applies. Data is permanently deleted after the cooling-off period.</p>

      <h2>9. Contact</h2>
      <p><a href="mailto:legal@recoverscore.com" className="text-rs-teal">legal@recoverscore.com</a></p>
    </article>
  );
}
