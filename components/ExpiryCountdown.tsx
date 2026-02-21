'use client';

import { useState, useEffect } from 'react';

interface ExpiryCountdownProps {
  expiresAt: string;
  onExpired?: () => void;
}

export default function ExpiryCountdown({ expiresAt, onExpired }: ExpiryCountdownProps) {
  const [remaining, setRemaining] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const update = () => {
      const now = Date.now();
      const end = new Date(expiresAt).getTime();
      const diff = end - now;

      if (diff <= 0) {
        setExpired(true);
        setRemaining('Expired');
        onExpired?.();
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      // Urgent when < 2 hours remain
      setUrgent(diff < 2 * 60 * 60 * 1000);

      if (hours > 0) {
        setRemaining(`${hours}h ${minutes}m remaining`);
      } else if (minutes > 0) {
        setRemaining(`${minutes}m ${seconds}s remaining`);
      } else {
        setRemaining(`${seconds}s remaining`);
      }
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, onExpired]);

  if (expired) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--rs-critical-wash)] border border-red-200/50">
        <div className="w-2 h-2 rounded-full bg-[var(--rs-critical)]" />
        <span className="text-[11px] font-bold text-red-600 font-mono">EXPIRED</span>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${
        urgent
          ? 'bg-[var(--rs-warning-wash)] border-orange-200/50'
          : 'bg-[var(--rs-surface)] border-[var(--rs-border)]'
      }`}
    >
      <div
        className={`w-2 h-2 rounded-full ${urgent ? 'bg-[var(--rs-warning)] animate-pulse' : 'bg-[var(--rs-teal)]'}`}
      />
      <span
        className={`text-[11px] font-mono font-medium ${
          urgent ? 'text-orange-600' : 'text-[var(--rs-text-secondary)]'
        }`}
      >
        {remaining}
      </span>
    </div>
  );
}
