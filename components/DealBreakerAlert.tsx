import Link from 'next/link';

interface DealBreakerAlertProps {
  dealBreakers: Array<{
    sub_domain: string;
    ceiling: string;
    value: number;
  }>;
  cappedBy?: string;
  compact?: boolean;
}

export default function DealBreakerAlert({ dealBreakers, cappedBy, compact = false }: DealBreakerAlertProps) {
  if (!dealBreakers || dealBreakers.length === 0) return null;

  return (
    <div
      className="rounded-[var(--radius-lg)] overflow-hidden"
      style={{ boxShadow: 'var(--shadow-glow-red)' }}
    >
      {/* Header */}
      <div className="bg-red-600 px-4 py-2.5 flex items-center gap-2">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
        <span className="text-sm font-semibold text-white">
          {dealBreakers.length} Deal-Breaker{dealBreakers.length > 1 ? 's' : ''} Active
          {cappedBy && <span className="font-normal text-white/80"> — Rating capped at {cappedBy}</span>}
        </span>
      </div>

      {/* Body */}
      {!compact && (
        <div className="bg-[var(--rs-critical-wash)] border border-red-200 border-t-0 px-4 py-3 space-y-2">
          {dealBreakers.map((db, i) => (
            <div key={i} className="flex items-center gap-3 text-sm">
              <div className="rs-dot rs-dot-critical" />
              <span className="text-[var(--rs-text-secondary)]">
                <span className="font-medium text-[var(--rs-text-primary)]">{db.sub_domain}</span>
                {' '}— scored {db.value}/5, ceiling {db.ceiling}
              </span>
            </div>
          ))}
          <Link
            href="/remediations?priority=P0-CRITICAL"
            className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:text-red-800 mt-1"
          >
            View critical remediations
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      )}
    </div>
  );
}
