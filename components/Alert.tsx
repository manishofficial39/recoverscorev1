'use client';

interface AlertProps {
  type: 'error' | 'warning' | 'success' | 'info';
  message: string;
  onDismiss?: () => void;
  className?: string;
}

const STYLES = {
  error: {
    bg: 'var(--rs-critical-wash)',
    border: 'rgba(220, 38, 38, 0.2)',
    text: '#B91C1C',
    icon: 'M12 9v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
  warning: {
    bg: 'var(--rs-warning-wash)',
    border: 'rgba(234, 88, 12, 0.2)',
    text: '#C2410C',
    icon: 'M12 9v4m0 4h.01M12 2l9.5 16.5H2.5L12 2z',
  },
  success: {
    bg: 'var(--rs-success-wash)',
    border: 'rgba(22, 163, 74, 0.2)',
    text: '#15803D',
    icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  },
  info: {
    bg: 'var(--rs-info-wash)',
    border: 'rgba(37, 99, 235, 0.2)',
    text: '#1D4ED8',
    icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
};

export default function Alert({ type, message, onDismiss, className = '' }: AlertProps) {
  const s = STYLES[type];
  return (
    <div
      className={`rounded-[var(--radius-md)] px-4 py-3 flex items-center gap-3 animate-fade-in ${className}`}
      style={{ background: s.bg, border: `1px solid ${s.border}` }}
      role="alert"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={s.text} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
        <path d={s.icon} />
      </svg>
      <p className="text-[13px] flex-1" style={{ color: s.text }}>{message}</p>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="shrink-0 text-[12px] font-medium hover:opacity-80 transition-opacity"
          style={{ color: s.text }}
          aria-label="Dismiss"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
