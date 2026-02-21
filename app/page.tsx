import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'RecoverScore — The Credit Rating System for Ransomware Recoverability',
  description:
    'Can you actually recover from ransomware? 20 questions. 15 minutes. Your AAA-to-D ransomware recovery readiness score — free.',
  openGraph: {
    title: 'RecoverScore — Can You Actually Recover from Ransomware?',
    description:
      '20 questions. 15 minutes. Your AAA-to-D ransomware recovery readiness score — free. No credit card required.',
    url: 'https://recoverscore.com',
    siteName: 'RecoverScore',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RecoverScore — Can You Actually Recover from Ransomware?',
    description: '20 questions. 15 minutes. Your AAA-to-D recovery readiness score — free.',
  },
};

export default function LandingPage() {
  return (
    <div className="rs-landing">
      {/* ====== NAV ====== */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-rs-navy/80 border-b border-white/5">
        <div className="mx-auto max-w-6xl flex items-center justify-between px-6 py-4">
          <span className="text-lg font-bold tracking-tight text-white">
            Recover<span className="text-rs-teal">Score</span>
          </span>
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-400">
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
            <Link href="/login" className="hover:text-white transition-colors">Sign In</Link>
            <Link
              href="/register"
              className="rounded-md bg-rs-teal px-4 py-2 text-sm font-semibold text-white hover:bg-rs-teal-light transition-colors"
            >
              Get Free Rating
            </Link>
          </div>
        </div>
      </nav>

      {/* ====== HERO ====== */}
      <section className="relative min-h-[90vh] flex items-center bg-rs-navy overflow-hidden">
        {/* Grid background */}
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }} />
        {/* Radial glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-rs-teal/10 rounded-full blur-[120px]" />

        <div className="relative mx-auto max-w-4xl px-6 pt-32 pb-20 text-center">
          <p className="inline-block rounded-full border border-rs-teal/30 bg-rs-teal/10 px-4 py-1.5 text-xs font-medium tracking-wide text-rs-teal mb-8">
            RANSOMWARE RECOVERY READINESS
          </p>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white leading-[1.1] tracking-tight">
            Can you actually recover
            <br />
            <span className="text-rs-teal">from ransomware?</span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
            Most organizations assume they can. RecoverScore proves whether they&rsquo;re right.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="rounded-lg bg-rs-teal px-8 py-4 text-base font-bold text-white shadow-lg shadow-rs-teal/25 hover:bg-rs-teal-light hover:shadow-rs-teal/35 transition-all"
            >
              Get Your Free Recovery Rating &rarr;
            </Link>
          </div>

          <p className="mt-4 text-sm text-gray-500">
            20 questions &middot; 15 minutes &middot; No credit card required
          </p>

          {/* Rating scale preview */}
          <div className="mt-16 flex items-center justify-center gap-2 sm:gap-3">
            {[
              { r: 'AAA', c: '#0D9488' }, { r: 'AA', c: '#16A34A' }, { r: 'A', c: '#65A30D' },
              { r: 'BBB', c: '#CA8A04' }, { r: 'BB', c: '#EA580C' }, { r: 'B', c: '#DC2626' },
              { r: 'CCC', c: '#991B1B' }, { r: 'D', c: '#450A0A' },
            ].map(({ r, c }) => (
              <div
                key={r}
                className="flex items-center justify-center rounded-md w-10 h-10 sm:w-12 sm:h-12 text-xs sm:text-sm font-black text-white shadow-sm"
                style={{ backgroundColor: c }}
              >
                {r}
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-gray-600">
            Credit-rating scale for ransomware recoverability
          </p>
        </div>
      </section>

      {/* ====== PROBLEM ====== */}
      <section className="bg-rs-dark py-24 px-6">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-semibold text-rs-teal uppercase tracking-widest mb-4">The Problem</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            The Readiness Illusion
          </h2>
          <div className="mt-8 space-y-5 text-gray-400 text-lg leading-relaxed">
            <p>
              Every organization has backups. Most have DR plans. Almost none have tested whether they actually work under ransomware conditions.
            </p>
            <p>
              Backup job success does not equal recovery capability. An untested DR plan is a theoretical DR plan. And when ransomware hits at 2 AM on a Sunday, theory doesn&rsquo;t restore operations.
            </p>
            <p className="text-white font-medium">
              RecoverScore closes the gap between what organizations believe about their recovery readiness and what&rsquo;s actually true.
            </p>
          </div>
        </div>
      </section>

      {/* ====== HOW IT WORKS ====== */}
      <section id="how-it-works" className="bg-rs-navy py-24 px-6">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-semibold text-rs-teal uppercase tracking-widest mb-4 text-center">How It Works</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight text-center">
            From Assumption to Proof in Three Steps
          </h2>

          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Assess',
                body: 'Complete our scenario-based executive assessment. 20 questions, 15 minutes. Each question is a real-world incident scenario, not a compliance checkbox.',
              },
              {
                step: '02',
                title: 'Score',
                body: 'Receive your AAA-to-D recovery readiness rating. See domain-level breakdown across recovery testing, backup, DR, incident response, and vendor risk. Deal-breaker gaps flagged immediately.',
              },
              {
                step: '03',
                title: 'Improve',
                body: 'Unlock prioritized remediation with P0-P3 classifications, assign owners, track progress, and watch your rating improve. AI-assisted verification ensures improvements are real.',
              },
            ].map(({ step, title, body }) => (
              <div key={step} className="group relative">
                <div className="absolute -top-3 -left-2 text-6xl font-black text-rs-teal/10 select-none">
                  {step}
                </div>
                <div className="relative rounded-xl border border-white/5 bg-white/[0.02] p-8 hover:border-rs-teal/20 transition-colors h-full">
                  <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
                  <p className="text-gray-400 leading-relaxed">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== TRUST ====== */}
      <section className="bg-rs-dark py-24 px-6 border-t border-white/5">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-semibold text-rs-teal uppercase tracking-widest mb-4">Methodology</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Built on Real-World Incident Data
          </h2>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
            {[
              'Derived from 7-pillar enterprise cyber resilience framework deployed across Fortune 500 environments',
              'Validated by 7 industry practitioners including Fortune 100 CISOs and former Big 4 directors',
              'Maps to NIST CSF 2.0, ISO 27001, HIPAA, NERC-CIP, DORA, APRA CPS 234, and MAS TRM',
              'Scenarios informed by CrowdStrike, Change Healthcare, Okta, and major cloud provider incidents',
            ].map((item, i) => (
              <div
                key={i}
                className="rounded-lg border border-white/5 bg-white/[0.02] p-5 flex gap-3"
              >
                <span className="shrink-0 mt-1 h-2 w-2 rounded-full bg-rs-teal" />
                <p className="text-gray-400 text-sm leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== DIFFERENTIATION ====== */}
      <section className="bg-rs-navy py-24 px-6">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-semibold text-rs-teal uppercase tracking-widest mb-4 text-center">Differentiation</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight text-center mb-12">
            Not Another Security Assessment
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-4 text-gray-500 font-medium">What others do</th>
                  <th className="text-left py-4 px-4 text-rs-teal font-semibold">What RecoverScore does</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {[
                  ['Assess backup infrastructure in isolation', 'Evaluate the full recovery chain: backup \u2192 DR \u2192 incident response \u2192 governance \u2192 vendor risk'],
                  ['Annual point-in-time audit', 'Continuous scoring with recalculation as you remediate'],
                  ['Generic best practice recommendations', 'Infrastructure-specific remediation mapped to your technology stack'],
                  ['Technical reports nobody reads', 'AAA-to-D executive rating that boards, insurers, and auditors understand'],
                  ['Assume recovery works', 'Prove whether recovery works through testing validation and deal-breaker enforcement'],
                ].map(([them, us], i) => (
                  <tr key={i}>
                    <td className="py-4 px-4 text-gray-500">{them}</td>
                    <td className="py-4 px-4 text-gray-300">{us}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ====== DEAL-BREAKER ====== */}
      <section className="bg-rs-dark py-24 px-6 border-t border-white/5">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-xl border-2 border-red-900/50 bg-red-950/20 p-8 sm:p-12">
            <p className="text-xs font-semibold text-red-400 uppercase tracking-widest mb-4">Deal-Breaker System</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Untested Recovery Is Not Recovery
            </h2>
            <div className="mt-6 space-y-4 text-gray-400 leading-relaxed">
              <p>
                RecoverScore enforces a principle most assessment tools ignore: if you&rsquo;ve never tested your recovery, you can&rsquo;t score well. Period.
              </p>
              <p>
                Our deal-breaker system imposes hard ceilings on ratings when critical capabilities are missing &mdash; no amount of infrastructure investment can compensate for untested recovery, missing incident response plans, or mutable backups.
              </p>
              <p className="text-red-300 font-medium">
                This reflects what happens in real incidents: organizations with untested recovery fail at dramatically higher rates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ====== WHO IT'S FOR ====== */}
      <section className="bg-rs-navy py-24 px-6">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-semibold text-rs-teal uppercase tracking-widest mb-4 text-center">Audience</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight text-center mb-12">
            Built for the Teams That Own Recovery
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              {
                role: 'CISO / CTO',
                body: 'Get a board-ready metric for your resilience posture. Stop presenting technical dashboards executives don\u2019t understand. Present an AAA-to-D rating they do.',
              },
              {
                role: 'VP of IT / Infrastructure',
                body: 'See exactly where your gaps are across backup, DR, incident response, and vendor risk. Prioritize remediation based on business impact.',
              },
              {
                role: 'CFO / Board',
                body: 'Understand recovery risk in financial terms. Know what one day of downtime costs. Validate that resilience investments are working.',
              },
              {
                role: 'Cyber Insurance',
                body: 'Produce evidence of tested recovery, documented procedures, and continuous improvement for policy renewals and claims.',
              },
            ].map(({ role, body }) => (
              <div
                key={role}
                className="rounded-xl border border-white/5 bg-white/[0.02] p-6"
              >
                <p className="text-sm font-bold text-rs-teal mb-2">{role}</p>
                <p className="text-gray-400 text-sm leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== PRICING ====== */}
      <section id="pricing" className="bg-rs-dark py-24 px-6 border-t border-white/5">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-semibold text-rs-teal uppercase tracking-widest mb-4 text-center">Pricing</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight text-center mb-12">
            Start Free. Scale When Ready.
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Free */}
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-8">
              <p className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Free</p>
              <p className="text-3xl font-bold text-white mt-2">$0</p>
              <p className="text-sm text-gray-500 mt-1">Executive Assessment</p>
              <ul className="mt-6 space-y-3 text-sm text-gray-400">
                {[
                  '20-question scenario-based assessment',
                  'AAA-to-D recovery readiness rating',
                  'Top 3 critical gaps identified',
                  'Deal-breaker visibility',
                  'No credit card required',
                ].map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-rs-teal shrink-0 mt-0.5">&check;</span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="mt-8 block w-full rounded-lg border border-rs-teal text-center px-6 py-3 text-sm font-semibold text-rs-teal hover:bg-rs-teal/10 transition-colors"
              >
                Get Free Rating &rarr;
              </Link>
            </div>

            {/* Paid */}
            <div className="rounded-xl border-2 border-rs-teal bg-rs-teal/5 p-8 relative">
              <div className="absolute -top-3 left-6 rounded-full bg-rs-teal px-3 py-1 text-[10px] font-bold text-white uppercase tracking-wider">
                Full Platform
              </div>
              <p className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Professional</p>
              <p className="text-3xl font-bold text-white mt-2">From $6,000<span className="text-lg text-gray-500">/yr</span></p>
              <p className="text-sm text-gray-500 mt-1">Deep Assessment + Continuous Tracking</p>
              <ul className="mt-6 space-y-3 text-sm text-gray-400">
                {[
                  '130+ adaptive questions across 8 domains',
                  'Team collaboration with role-based assignment',
                  'Prioritized remediation engine (P0-P3)',
                  'AI-assisted verification of improvements',
                  'Historical trending and score evolution',
                  'Custom assessment question library',
                ].map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-rs-teal shrink-0 mt-0.5">&check;</span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="mt-8 block w-full rounded-lg bg-rs-teal text-center px-6 py-3 text-sm font-bold text-white hover:bg-rs-teal-light transition-colors shadow-lg shadow-rs-teal/25"
              >
                Start Free, Upgrade Anytime &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ====== FAQ ====== */}
      <section id="faq" className="bg-rs-navy py-24 px-6">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-semibold text-rs-teal uppercase tracking-widest mb-4 text-center">FAQ</p>
          <h2 className="text-3xl font-bold text-white tracking-tight text-center mb-12">
            Common Questions
          </h2>

          <div className="space-y-6">
            {[
              {
                q: 'Is RecoverScore a backup assessment tool?',
                a: 'No. Backup is one of eight domains we evaluate. RecoverScore assesses the full recovery chain \u2014 from backup infrastructure through disaster recovery, incident response, organizational readiness, and third-party vendor risk.',
              },
              {
                q: 'How is the AAA-to-D rating calculated?',
                a: 'Responses are weighted across domains and normalized to a 1.00\u20135.00 maturity score, then translated to a letter rating. Critical gaps impose hard ceilings \u2014 if you\u2019ve never tested recovery, your rating can\u2019t exceed BB regardless of other scores.',
              },
              {
                q: 'Is it vendor-neutral?',
                a: 'Yes. RecoverScore evaluates capabilities, not products. Whether you use Veeam, Commvault, native cloud tools, or custom solutions \u2014 the platform assesses whether your recovery approach works.',
              },
              {
                q: 'How long does the deep assessment take?',
                a: 'The executive assessment takes 15 minutes. The deep assessment is distributed across your team \u2014 each contributor answers questions in their domain. Typical completion: 1\u20132 weeks across a team of 3\u20135 people.',
              },
              {
                q: 'What happens to my data?',
                a: 'All data is encrypted in transit and at rest. Multi-tenant isolation ensures your data is never visible to other organizations. GDPR-compliant with full deletion capability.',
              },
              {
                q: 'Can I use RecoverScore results for compliance or insurance?',
                a: 'Yes. Every finding maps to recognized frameworks (NIST CSF, ISO 27001, etc.). Assessment results, remediation tracking, and score history create an evidence trail suitable for auditors and insurance claims.',
              },
            ].map(({ q, a }, i) => (
              <details key={i} className="group rounded-lg border border-white/5 bg-white/[0.02] overflow-hidden">
                <summary className="cursor-pointer px-6 py-4 text-sm font-semibold text-white flex items-center justify-between list-none">
                  {q}
                  <span className="text-gray-500 group-open:rotate-45 transition-transform text-lg">+</span>
                </summary>
                <div className="px-6 pb-5 text-sm text-gray-400 leading-relaxed">
                  {a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ====== FINAL CTA ====== */}
      <section className="bg-rs-dark py-24 px-6 border-t border-white/5">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
            Your board will ask about ransomware recovery.
            <br />
            <span className="text-rs-teal">Know the answer before they do.</span>
          </h2>
          <div className="mt-10">
            <Link
              href="/register"
              className="inline-block rounded-lg bg-rs-teal px-10 py-4 text-base font-bold text-white shadow-lg shadow-rs-teal/25 hover:bg-rs-teal-light hover:shadow-rs-teal/35 transition-all"
            >
              Get Your Free Recovery Rating &rarr;
            </Link>
            <p className="mt-4 text-sm text-gray-500">
              20 questions &middot; 15 minutes &middot; No credit card &middot; No sales call required
            </p>
          </div>
        </div>
      </section>

      {/* ====== FOOTER ====== */}
      <footer className="bg-rs-navy border-t border-white/5 py-12 px-6">
        <div className="mx-auto max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <span className="text-sm font-bold text-white">
              Recover<span className="text-rs-teal">Score</span>
            </span>
            <p className="text-xs text-gray-600 mt-1">
              The Credit Rating System for Ransomware Recoverability
            </p>
          </div>
          <div className="flex items-center gap-6 text-xs text-gray-500">
            <Link href="/privacy" className="hover:text-gray-300 transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-gray-300 transition-colors">Terms of Service</Link>
            <Link href="/security" className="hover:text-gray-300 transition-colors">Security</Link>
            <Link href="/settings" className="hover:text-gray-300 transition-colors">GDPR</Link>
          </div>
        </div>
        <div className="mx-auto max-w-5xl mt-8 pt-6 border-t border-white/5">
          <p className="text-xs text-gray-600 text-center">
            &copy; 2026 RecoverScore. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
