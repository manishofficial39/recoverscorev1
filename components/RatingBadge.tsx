import { RATING_SCALE, type Rating } from '@/lib/constants';

interface RatingBadgeProps {
  rating: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  maturity?: number;
  animated?: boolean;
  showLabel?: boolean;
}

const SIZE_MAP = {
  sm: { badge: 'w-10 h-10 text-xs', ring: '2px', text: 'text-[10px]' },
  md: { badge: 'w-14 h-14 text-sm', ring: '2px', text: 'text-xs' },
  lg: { badge: 'w-20 h-20 text-xl', ring: '3px', text: 'text-sm' },
  xl: { badge: 'w-28 h-28 text-3xl', ring: '3px', text: 'text-base' },
};

export default function RatingBadge({
  rating,
  size = 'md',
  maturity,
  animated = false,
  showLabel = false,
}: RatingBadgeProps) {
  const def = RATING_SCALE[rating as Rating];
  if (!def) return null;

  const s = SIZE_MAP[size];

  return (
    <div className={`inline-flex flex-col items-center gap-2 ${animated ? 'animate-badge-reveal' : ''}`}>
      {/* Badge */}
      <div
        className={`
          ${s.badge} rounded-[var(--radius-md)] font-mono font-bold
          flex items-center justify-center
          text-white tracking-tight
          shadow-sm
        `}
        style={{
          backgroundColor: def.color,
          boxShadow: `0 0 0 ${s.ring} ${def.color}20, 0 2px 8px ${def.color}30`,
        }}
      >
        {rating}
      </div>

      {/* Maturity score */}
      {maturity !== undefined && (
        <span className={`font-mono ${s.text} font-medium text-[var(--rs-text-secondary)]`}>
          {maturity.toFixed(2)}
          <span className="text-[var(--rs-text-tertiary)]"> / 5.00</span>
        </span>
      )}

      {/* Label */}
      {showLabel && (
        <span className="text-[11px] font-medium text-[var(--rs-text-tertiary)] uppercase tracking-wider">
          {def.label}
        </span>
      )}
    </div>
  );
}
