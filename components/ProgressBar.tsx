interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showPercent?: boolean;
  size?: 'sm' | 'md';
  color?: string;
}

export default function ProgressBar({
  value,
  max = 100,
  label,
  showPercent = false,
  size = 'sm',
  color,
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const h = size === 'sm' ? 'h-1.5' : 'h-2.5';

  return (
    <div className="w-full">
      {(label || showPercent) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && <span className="text-[12px] font-medium text-[var(--rs-text-secondary)]">{label}</span>}
          {showPercent && <span className="text-[11px] font-mono font-medium text-[var(--rs-text-tertiary)]">{Math.round(pct)}%</span>}
        </div>
      )}
      <div className={`${h} rounded-full bg-[var(--rs-border)] overflow-hidden`}>
        <div
          className={`${h} rounded-full animate-progress-fill`}
          style={{
            width: `${pct}%`,
            backgroundColor: color || 'var(--rs-teal)',
          }}
        />
      </div>
    </div>
  );
}
