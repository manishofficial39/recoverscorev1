'use client';

import { useState } from 'react';

interface CodeEntryProps {
  onValidated: (data: {
    code_id: string;
    assessment_type: string;
    company_label: string;
    partner_name: string | null;
    expires_at: string;
  }) => void;
}

export default function CodeEntry({ onValidated }: CodeEntryProps) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/assess/validate-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.toUpperCase() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Validation failed');
        setLoading(false);
        return;
      }

      if (!data.valid) {
        setError(data.reason || 'Invalid code');
        setLoading(false);
        return;
      }

      onValidated(data);
    } catch {
      setError('Network error. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: 'var(--rs-navy)' }}>
      <div className="w-full max-w-sm animate-fade-in">
        <div className="text-center mb-8">
          <h1 className="text-xl font-bold text-white tracking-tight">
            Recover<span className="text-[var(--rs-teal)]">Score</span>
          </h1>
          <p className="text-[13px] text-white/40 mt-2">Enter your access code to begin</p>
        </div>

        <div className="rs-card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="rs-label block mb-2">Access Code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => {
                  const v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
                  setCode(v);
                  setError('');
                }}
                className="rs-input text-center text-2xl font-mono tracking-[0.3em] !py-4"
                placeholder="● ● ● ● ● ●"
                maxLength={6}
                autoFocus
                autoComplete="off"
                spellCheck={false}
              />
              <div className="flex justify-center gap-1.5 mt-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full transition-colors"
                    style={{
                      backgroundColor: i < code.length ? 'var(--rs-teal)' : 'var(--rs-border)',
                    }}
                  />
                ))}
              </div>
            </div>

            {error && (
              <div className="rounded-[var(--radius-md)] bg-[var(--rs-critical-wash)] border border-red-200/50 px-3 py-2.5">
                <p className="text-[12px] text-red-600">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={code.length !== 6 || loading}
              className="rs-btn rs-btn-primary w-full"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Validating...
                </span>
              ) : (
                'Continue'
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[var(--rs-border)]">
            <p className="text-[11px] text-[var(--rs-text-tertiary)] text-center">
              No code?{' '}
              <a href="/assess/executive" className="text-[var(--rs-teal)] hover:underline">
                Take the free Executive 20Q assessment
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
