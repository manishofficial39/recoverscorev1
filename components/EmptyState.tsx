'use client';

import Link from 'next/link';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  secondaryAction?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
}

export default function EmptyState({ icon, title, description, action, secondaryAction }: EmptyStateProps) {
  return (
    <div className="flex items-center justify-center py-16 animate-fade-in">
      <div className="max-w-sm text-center">
        {icon && (
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[var(--rs-teal-wash)] flex items-center justify-center mb-5">
            {icon}
          </div>
        )}
        <h3 className="text-lg font-bold text-[var(--rs-text-primary)] tracking-tight">{title}</h3>
        <p className="mt-2 text-sm text-[var(--rs-text-secondary)] leading-relaxed">{description}</p>

        {(action || secondaryAction) && (
          <div className="mt-6 flex flex-col sm:flex-row gap-2 justify-center">
            {action && (
              action.href ? (
                <Link href={action.href} className="rs-btn rs-btn-primary rs-btn-sm">{action.label}</Link>
              ) : (
                <button onClick={action.onClick} className="rs-btn rs-btn-primary rs-btn-sm">{action.label}</button>
              )
            )}
            {secondaryAction && (
              secondaryAction.href ? (
                <Link href={secondaryAction.href} className="rs-btn rs-btn-secondary rs-btn-sm">{secondaryAction.label}</Link>
              ) : (
                <button onClick={secondaryAction.onClick} className="rs-btn rs-btn-secondary rs-btn-sm">{secondaryAction.label}</button>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
