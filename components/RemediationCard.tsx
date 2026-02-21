import Link from 'next/link';

interface RemediationCardProps {
  id: string;
  priority: string;
  gapDescription: string;
  recommendation: string;
  status: string;
  aiVerified: boolean;
  aiRounds: number;
  assignedTo?: string | null;
  compact?: boolean;
}

const PRIORITY_STYLES: Record<string, { dot: string; label: string; accent: string }> = {
  'P0-CRITICAL': { dot: 'rs-dot-critical', label: 'Critical', accent: 'var(--rs-critical)' },
  'P1-HIGH': { dot: 'rs-dot-warning', label: 'High', accent: 'var(--rs-warning)' },
  'P2-MEDIUM': { dot: 'bg-yellow-500', label: 'Medium', accent: '#CA8A04' },
  'P3-LOW': { dot: 'rs-dot-info', label: 'Low', accent: 'var(--rs-info)' },
};

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  open: { bg: 'bg-stone-100', text: 'text-stone-600', label: 'Open' },
  assigned: { bg: 'bg-blue-50', text: 'text-blue-700', label: 'Assigned' },
  in_progress: { bg: 'bg-orange-50', text: 'text-orange-700', label: 'In Progress' },
  resolved: { bg: 'bg-emerald-50', text: 'text-emerald-700', label: 'Resolved' },
  wont_fix: { bg: 'bg-stone-100', text: 'text-stone-400', label: "Won't Fix" },
};

export default function RemediationCard({
  id,
  priority,
  gapDescription,
  recommendation,
  status,
  aiVerified,
  aiRounds,
  assignedTo,
  compact = false,
}: RemediationCardProps) {
  const ps = PRIORITY_STYLES[priority] || PRIORITY_STYLES['P3-LOW'];
  const ss = STATUS_STYLES[status] || STATUS_STYLES.open;

  return (
    <Link
      href={`/remediations/${id}`}
      className="rs-card rs-card-interactive block p-4 group"
      style={{ borderLeftWidth: '3px', borderLeftColor: ps.accent }}
    >
      <div className="flex items-start gap-3">
        {/* Priority dot */}
        <div className={`rs-dot ${ps.dot} mt-1.5`} />

        <div className="flex-1 min-w-0">
          {/* Header row */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider" style={{ color: ps.accent }}>
              {priority}
            </span>
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${ss.bg} ${ss.text}`}>
              {ss.label}
            </span>
            {aiVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Verified
              </span>
            )}
            {!aiVerified && aiRounds > 0 && (
              <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                Round {aiRounds}/3
              </span>
            )}
          </div>

          {/* Description */}
          <p className={`mt-1.5 text-[13px] font-medium text-[var(--rs-text-primary)] leading-snug ${compact ? 'line-clamp-1' : 'line-clamp-2'}`}>
            {gapDescription}
          </p>

          {/* Recommendation (full mode only) */}
          {!compact && (
            <p className="mt-1 text-[12px] text-[var(--rs-text-tertiary)] line-clamp-1">
              {recommendation}
            </p>
          )}
        </div>

        {/* Arrow */}
        <svg
          width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          className="text-[var(--rs-text-tertiary)] group-hover:text-[var(--rs-teal)] group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
        >
          <path d="M9 18l6-6-6-6" />
        </svg>
      </div>
    </Link>
  );
}
