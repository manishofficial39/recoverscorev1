import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { createServerSupabaseClient } from '@/lib/supabase';
import { RATING_SCALE, maturityToRating } from '@/lib/constants';
import RemediationDetailWrapper from './DetailWrapper';

export default async function RemediationDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('users')
    .select('role, company_id')
    .eq('id', user.id)
    .single();

  const { data: remediation, error } = await supabase
    .from('remediations')
    .select('*')
    .eq('id', params.id)
    .single();

  if (error || !remediation) notFound();

  const { data: question } = await supabase
    .from('questions')
    .select('*')
    .eq('id', remediation.question_id)
    .single();

  const { data: response } = await supabase
    .from('responses')
    .select('*')
    .eq('id', remediation.response_id)
    .single();

  const { data: teamMembers } = await supabase
    .from('users')
    .select('id, full_name, email, role')
    .eq('company_id', profile?.company_id)
    .order('full_name');

  const ratingColor = RATING_SCALE[maturityToRating(Number(response?.answer_value || 1))]?.color || '#A8A29E';

  const PRIORITY_CONFIG: Record<string, { accent: string; bg: string; border: string; desc: string }> = {
    'P0-CRITICAL': { accent: 'var(--rs-critical)', bg: 'var(--rs-critical-wash)', border: 'border-red-200', desc: 'Deal-breaker gap limiting your maximum rating' },
    'P1-HIGH': { accent: 'var(--rs-warning)', bg: 'var(--rs-warning-wash)', border: 'border-orange-200', desc: 'Significant capability gap' },
    'P2-MEDIUM': { accent: '#CA8A04', bg: 'rgba(202,138,4,0.06)', border: 'border-yellow-200', desc: 'Documented but untested' },
    'P3-LOW': { accent: 'var(--rs-info)', bg: 'var(--rs-info-wash)', border: 'border-blue-200', desc: 'Managed, room for optimization' },
  };

  const pc = PRIORITY_CONFIG[remediation.priority] || PRIORITY_CONFIG['P3-LOW'];

  return (
    <div className="max-w-3xl space-y-5 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-[13px]">
        <Link href="/remediations" className="text-[var(--rs-text-tertiary)] hover:text-[var(--rs-teal)] transition-colors">
          Remediations
        </Link>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[var(--rs-text-tertiary)]">
          <path d="M9 18l6-6-6-6" />
        </svg>
        <span className="font-mono font-medium text-[var(--rs-text-primary)]">{question?.question_id || 'Detail'}</span>
      </div>

      {/* Priority banner */}
      <div
        className={`rounded-[var(--radius-lg)] border ${pc.border} p-4`}
        style={{ backgroundColor: pc.bg, borderLeftWidth: '3px', borderLeftColor: pc.accent }}
      >
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider" style={{ color: pc.accent }}>
            {remediation.priority}
          </span>
          <span className="text-[13px] font-medium text-[var(--rs-text-secondary)]">{pc.desc}</span>
        </div>
      </div>

      {/* Gap details */}
      <div className="rs-card p-6 space-y-5">
        <div>
          <span className="rs-section-label">Gap Description</span>
          <p className="text-[14px] text-[var(--rs-text-primary)] mt-2 leading-relaxed">{remediation.gap_description}</p>
        </div>

        <div className="h-px bg-[var(--rs-border)]" />

        <div>
          <span className="rs-section-label">Recommendation</span>
          <p className="text-[13px] text-[var(--rs-text-secondary)] mt-2 leading-relaxed">{remediation.recommendation}</p>
        </div>

        {/* Original question context */}
        {question && (
          <>
            <div className="h-px bg-[var(--rs-border)]" />
            <div className="rounded-[var(--radius-md)] bg-[var(--rs-surface)] border border-[var(--rs-border-subtle)] p-4">
              <span className="rs-section-label">Original Assessment Question</span>
              <p className="text-[13px] text-[var(--rs-text-primary)] mt-2 leading-relaxed">{question.question_text}</p>
              <div className="mt-3 flex items-center gap-4 flex-wrap">
                <span className="text-[11px] text-[var(--rs-text-tertiary)]">
                  <span className="font-medium text-[var(--rs-text-secondary)]">{question.domain}</span>
                </span>
                <span className="text-[11px] text-[var(--rs-text-tertiary)]">{question.sub_domain}</span>
                {response && (
                  <span className="text-[11px] font-mono">
                    Score:{' '}
                    <span className="font-bold" style={{ color: ratingColor }}>
                      {response.answer_value}/5
                    </span>
                  </span>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Client interactive sections */}
      <RemediationDetailWrapper
        remediation={remediation}
        teamMembers={teamMembers || []}
        isAdmin={profile?.role === 'company_admin'}
      />
    </div>
  );
}
