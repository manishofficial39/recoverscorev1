import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createServerSupabaseClient } from '@/lib/supabase';
import { RATING_SCALE, maturityToRating } from '@/lib/constants';
import type { Rating, DomainScore, DealBreakerRecord } from '@/lib/types';
import RatingBadge from '@/components/RatingBadge';
import DomainRadarChart from '@/components/DomainRadarChart';
import ScoreTrendLine from '@/components/ScoreTrendLine';
import DealBreakerAlert from '@/components/DealBreakerAlert';
import DomainScoreCard from '@/components/DomainScoreCard';
import RemediationCard from '@/components/RemediationCard';

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: latestScore } = await supabase
    .from('scores')
    .select('*')
    .order('calculated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  /* ── Empty state ── */
  if (!latestScore) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="max-w-md text-center animate-fade-in">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-[var(--rs-teal-wash)] flex items-center justify-center mb-6">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--rs-teal)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--rs-text-primary)]">
            Assess your recovery readiness
          </h1>
          <p className="mt-3 text-sm text-[var(--rs-text-secondary)] leading-relaxed max-w-sm mx-auto">
            Start with the 15-minute Executive Assessment for your initial AAA-to-D rating, then go deeper with 130+ technical questions.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/assess/executive" className="rs-btn rs-btn-primary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
              Start Executive 20Q
            </Link>
            <Link href="/assess/deep" className="rs-btn rs-btn-secondary">
              Deep Assessment
            </Link>
          </div>
          <p className="mt-4 text-[11px] text-[var(--rs-text-tertiary)]">
            20 questions &middot; 15 minutes &middot; Scenario-based
          </p>
        </div>
      </div>
    );
  }

  /* ── Data ── */
  const { data: scoreHistory } = await supabase
    .from('scores')
    .select('overall_maturity, overall_rating, is_capped, calculated_at')
    .order('calculated_at', { ascending: true })
    .limit(20);

  const trendData = (scoreHistory || []).map((s) => ({
    date: new Date(s.calculated_at).toLocaleDateString(),
    maturity: Number(s.overall_maturity),
    rating: s.overall_rating,
    isCapped: s.is_capped,
  }));

  const { data: topGaps } = await supabase
    .from('remediations')
    .select('id, priority, gap_description, recommendation, status, ai_verified, ai_verification_rounds')
    .in('status', ['open', 'assigned', 'in_progress'])
    .order('priority', { ascending: true })
    .limit(5);

  const domainScores = (latestScore.domain_scores || {}) as Record<string, DomainScore>;
  const activeDomains = (latestScore.active_domains || []) as string[];
  const dealBreakers = (latestScore.deal_breakers || []) as DealBreakerRecord[];
  const overallRating = latestScore.overall_rating as Rating;

  const { data: remCounts } = await supabase
    .from('remediations')
    .select('priority')
    .in('status', ['open', 'assigned', 'in_progress']);

  const priorityCounts: Record<string, number> = {};
  (remCounts || []).forEach((r) => {
    priorityCounts[r.priority] = (priorityCounts[r.priority] || 0) + 1;
  });
  const totalOpen = Object.values(priorityCounts).reduce((a, b) => a + b, 0);
  const criticalCount = priorityCounts['P0-CRITICAL'] || 0;

  return (
    <div className="space-y-6 stagger">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--rs-text-primary)]">Dashboard</h1>
          <p className="text-[13px] text-[var(--rs-text-tertiary)] mt-0.5">
            Last assessed {new Date(latestScore.calculated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/assess/executive" className="rs-btn rs-btn-secondary rs-btn-sm">Retake 20Q</Link>
          <Link href="/assess/deep" className="rs-btn rs-btn-primary rs-btn-sm">Deep Assessment</Link>
        </div>
      </div>

      {/* ── Hero row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Rating */}
        <div className="lg:col-span-3 rs-card p-6 flex flex-col items-center justify-center text-center">
          <span className="rs-section-label mb-4">Current Rating</span>
          <RatingBadge rating={overallRating} size="xl" maturity={Number(latestScore.overall_maturity)} showLabel />
          {latestScore.is_capped && (
            <div className="mt-4 rounded-[var(--radius-md)] bg-[var(--rs-critical-wash)] border border-red-200 px-3 py-2">
              <p className="text-[11px] text-red-700 font-medium">
                Capped from {latestScore.pre_cap_rating} &rarr; {overallRating}
              </p>
              <p className="text-[10px] text-red-600/70 mt-0.5">by {latestScore.capped_by} ceiling</p>
            </div>
          )}
          <p className="mt-3 text-[10px] font-mono text-[var(--rs-text-tertiary)]">{latestScore.weight_config}</p>
        </div>

        {/* Stats */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          <StatCard label="Open Items" value={totalOpen} sub={criticalCount > 0 ? `${criticalCount} critical` : 'none critical'} alert={criticalCount > 0} />
          <StatCard label="Domains" value={activeDomains.length} sub="of 8 active" />
          <StatCard label="Deal-Breakers" value={dealBreakers.length} sub="active" alert={dealBreakers.length > 0} />
        </div>

        {/* Trend */}
        <div className="lg:col-span-7 rs-card p-5">
          <span className="rs-section-label">Score Trend</span>
          <div className="mt-3">
            {trendData.length >= 2 ? (
              <ScoreTrendLine history={trendData} />
            ) : (
              <div className="h-[200px] flex items-center justify-center">
                <p className="text-sm text-[var(--rs-text-tertiary)]">Complete another assessment to see trend</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Deal-Breaker ── */}
      {dealBreakers.length > 0 && (
        <DealBreakerAlert dealBreakers={dealBreakers} cappedBy={latestScore.capped_by || undefined} />
      )}

      {/* ── Radar + Domains ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rs-card p-5">
          <span className="rs-section-label">Domain Maturity</span>
          <div className="mt-3">
            <DomainRadarChart domainScores={domainScores} activeDomains={activeDomains} />
          </div>
        </div>
        <div>
          <span className="rs-section-label">Domain Breakdown</span>
          <div className="mt-3 space-y-2">
            {activeDomains.map((domain) => {
              const ds = domainScores[domain];
              if (!ds) return null;
              return (
                <DomainScoreCard
                  key={domain}
                  domain={domain}
                  maturity={Number(ds.maturity)}
                  weight={Number(ds.weight)}
                  questionCount={ds.question_count}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Priority Gaps ── */}
      {topGaps && topGaps.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="rs-section-label">Top Priority Gaps</span>
            <Link href="/remediations" className="text-[12px] font-semibold text-[var(--rs-teal)] hover:text-[var(--rs-teal-light)] transition-colors">
              View all &rarr;
            </Link>
          </div>
          <div className="space-y-2">
            {topGaps.map((gap) => (
              <RemediationCard
                key={gap.id}
                id={gap.id}
                priority={gap.priority}
                gapDescription={gap.gap_description}
                recommendation={gap.recommendation}
                status={gap.status}
                aiVerified={gap.ai_verified}
                aiRounds={gap.ai_verification_rounds}
                compact
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, sub, alert = false }: { label: string; value: number; sub: string; alert?: boolean }) {
  return (
    <div className="rs-card p-4 flex-1">
      <span className="rs-section-label">{label}</span>
      <p className={`mt-2 text-2xl font-mono font-bold animate-count-up ${alert ? 'text-[var(--rs-critical)]' : 'text-[var(--rs-text-primary)]'}`}>
        {value}
      </p>
      <p className={`text-[11px] mt-0.5 ${alert ? 'text-red-500' : 'text-[var(--rs-text-tertiary)]'}`}>{sub}</p>
    </div>
  );
}
