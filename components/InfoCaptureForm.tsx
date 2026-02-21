'use client';

import { useState } from 'react';

const INDUSTRIES = [
  'Financial Services', 'Healthcare', 'Government', 'Technology',
  'Manufacturing', 'Energy & Utilities', 'Retail', 'Education',
  'Legal', 'Telecommunications', 'Transportation', 'Other',
];

const SIZES = [
  '1-50', '51-200', '201-500', '501-1000',
  '1001-5000', '5001-10000', '10000+',
];

interface InfoCaptureProps {
  assessmentType: 'executive' | 'workshop_60' | 'full_115';
  codeId?: string;
  companyLabel?: string;
  partnerFromCode?: string;
  expiresAt?: string;
  turnstileToken?: string;
  onComplete: (data: {
    assessment_id: string;
    display_id: string;
    participant_id: string;
    expires_at: string | null;
  }) => void;
}

export default function InfoCaptureForm({
  assessmentType,
  codeId,
  companyLabel,
  partnerFromCode,
  expiresAt,
  turnstileToken,
  onComplete,
}: InfoCaptureProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState(companyLabel || '');
  const [industry, setIndustry] = useState('');
  const [employeeCount, setEmployeeCount] = useState('');
  const [partnerName, setPartnerName] = useState(partnerFromCode || '');
  const [honeypot, setHoneypot] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const typeLabels: Record<string, string> = {
    executive: 'Executive 20Q Assessment',
    workshop_60: 'Group Workshop Assessment',
    full_115: 'Full Assessment',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/assess/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assessment_type: assessmentType,
          full_name: fullName,
          email,
          company_name: companyName,
          industry,
          employee_count: employeeCount,
          partner_name: partnerName || null,
          access_code_id: codeId || null,
          turnstile_token: turnstileToken || null,
          honeypot,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to start assessment');
        setLoading(false);
        return;
      }

      onComplete(data);
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: 'var(--rs-navy)' }}>
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <h1 className="text-xl font-bold text-white tracking-tight">
            Recover<span className="text-[var(--rs-teal)]">Score</span>
          </h1>
          <p className="text-[13px] text-white/40 mt-2">{typeLabels[assessmentType]}</p>
          {expiresAt && (
            <p className="text-[11px] text-[var(--rs-warning)] mt-1">
              Assessment window closes {new Date(expiresAt).toLocaleString()}
            </p>
          )}
        </div>

        <div className="rs-card p-8">
          <h2 className="text-lg font-bold text-[var(--rs-text-primary)] tracking-tight">
            Before we begin
          </h2>
          <p className="text-[13px] text-[var(--rs-text-tertiary)] mt-1">
            This information helps contextualize your results.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {/* Honeypot — invisible to humans */}
            <div className="absolute opacity-0 h-0 overflow-hidden" aria-hidden="true" tabIndex={-1}>
              <input
                type="text"
                name="website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <div>
              <label className="rs-label block mb-1.5">Full name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="rs-input"
                placeholder="Jane Smith"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="rs-label block mb-1.5">Work email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rs-input"
                placeholder="jane@company.com"
                required
              />
            </div>

            <div>
              <label className="rs-label block mb-1.5">Company name</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="rs-input"
                placeholder="Acme Corp"
                required
                disabled={!!companyLabel}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="rs-label block mb-1.5">Industry</label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="rs-input"
                  required
                >
                  <option value="">Select</option>
                  {INDUSTRIES.map((ind) => (
                    <option key={ind} value={ind}>{ind}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="rs-label block mb-1.5">Employees</label>
                <select
                  value={employeeCount}
                  onChange={(e) => setEmployeeCount(e.target.value)}
                  className="rs-input"
                  required
                >
                  <option value="">Select</option>
                  {SIZES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="rs-label block mb-1.5">Partner / Referral name <span className="text-[var(--rs-text-tertiary)]">(optional)</span></label>
              <input
                type="text"
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                className="rs-input"
                placeholder="Partner or consultant name"
                disabled={!!partnerFromCode}
              />
            </div>

            {error && (
              <div className="rounded-[var(--radius-md)] bg-[var(--rs-critical-wash)] border border-red-200/50 px-3 py-2.5">
                <p className="text-[12px] text-red-600">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="rs-btn rs-btn-primary w-full !mt-6"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Starting...
                </span>
              ) : (
                'Start Assessment'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
