import RatingBadge from './RatingBadge';
import { maturityToRating, RATING_SCALE, type Rating } from '@/lib/constants';

interface DomainScoreCardProps {
  domain: string;
  maturity: number;
  weight: number;
  questionCount: number;
}

export default function DomainScoreCard({ domain, maturity, weight, questionCount }: DomainScoreCardProps) {
  const rating = maturityToRating(maturity);
  const color = RATING_SCALE[rating as Rating]?.color || '#A8A29E';
  const domainLabel = domain.split(': ')[1] || domain;
  const domainKey = domain.split(':')[0]?.trim();

  return (
    <div className="rs-card p-4 flex items-center gap-4 group rs-card-interactive cursor-default">
      {/* Rating badge */}
      <RatingBadge rating={rating} size="sm" />

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono font-semibold text-[var(--rs-text-tertiary)]">{domainKey}</span>
          <span className="text-[13px] font-semibold text-[var(--rs-text-primary)] truncate">{domainLabel}</span>
        </div>

        {/* Maturity bar */}
        <div className="mt-2 flex items-center gap-3">
          <div className="flex-1 h-1.5 rounded-full bg-[var(--rs-border)] overflow-hidden">
            <div
              className="h-full rounded-full animate-progress-fill"
              style={{ width: `${(maturity / 5) * 100}%`, backgroundColor: color }}
            />
          </div>
          <span className="text-[11px] font-mono font-medium text-[var(--rs-text-secondary)] shrink-0">
            {maturity.toFixed(2)}
          </span>
        </div>

        {/* Meta */}
        <div className="mt-1.5 flex items-center gap-3 text-[10px] text-[var(--rs-text-tertiary)]">
          <span className="font-mono">{weight}% weight</span>
          <span>&middot;</span>
          <span>{questionCount} questions</span>
        </div>
      </div>
    </div>
  );
}
