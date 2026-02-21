'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createBrowserSupabaseClient } from '@/lib/supabase';

const INDUSTRIES = [
  'Financial Services', 'Healthcare', 'Energy & Utilities', 'Technology',
  'Manufacturing', 'Government', 'Retail', 'Education', 'Other',
];
const SIZES = ['1-50', '51-200', '201-1000', '1001-5000', '5000+'];

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createBrowserSupabaseClient();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Step 1
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Step 2
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('');
  const [employeeCount, setEmployeeCount] = useState('');

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // 1. Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (!authData.user) {
      setError('Registration failed. Please try again.');
      setLoading(false);
      return;
    }

    // 2. Create company
    const { data: company, error: companyError } = await supabase
      .from('companies')
      .insert({ name: companyName, industry, employee_count: employeeCount })
      .select()
      .single();

    if (companyError) {
      setError(companyError.message);
      setLoading(false);
      return;
    }

    // 3. Create user profile (company_admin)
    const { error: profileError } = await supabase.from('users').insert({
      id: authData.user.id,
      company_id: company.id,
      email,
      full_name: fullName,
      role: 'company_admin',
      activated_at: new Date().toISOString(),
    });

    if (profileError) {
      setError(profileError.message);
      setLoading(false);
      return;
    }

    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[var(--rs-navy)] flex">
      {/* Left: Brand */}
      <div className="hidden lg:flex lg:w-[45%] flex-col justify-between p-12">
        <Link href="/" className="text-lg font-bold text-white tracking-tight">
          Recover<span className="text-[var(--rs-teal)]">Score</span>
        </Link>
        <div>
          <h2 className="text-3xl font-bold text-white leading-tight tracking-tight">
            Know your recovery rating
            <br />
            <span className="text-[var(--rs-teal)]">before the board asks</span>
          </h2>
          <div className="mt-8 space-y-4">
            {[
              '20-question executive assessment, 15 minutes',
              'AAA-to-D rating with deal-breaker visibility',
              'No credit card required',
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-[var(--rs-teal)]/20 flex items-center justify-center shrink-0">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--rs-teal)" strokeWidth="3">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </div>
                <span className="text-sm text-white/50">{item}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-[11px] text-white/20">&copy; 2026 RecoverScore</p>
      </div>

      {/* Right: Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm animate-fade-in">
          {/* Mobile logo */}
          <div className="lg:hidden mb-8 text-center">
            <Link href="/" className="text-xl font-bold text-white tracking-tight">
              Recover<span className="text-[var(--rs-teal)]">Score</span>
            </Link>
          </div>

          <div className="rs-card p-8">
            {/* Step indicator */}
            <div className="flex items-center gap-2 mb-6">
              <div className={`h-1 flex-1 rounded-full transition-colors ${step >= 1 ? 'bg-[var(--rs-teal)]' : 'bg-[var(--rs-border)]'}`} />
              <div className={`h-1 flex-1 rounded-full transition-colors ${step >= 2 ? 'bg-[var(--rs-teal)]' : 'bg-[var(--rs-border)]'}`} />
            </div>

            <h1 className="text-xl font-bold text-[var(--rs-text-primary)] tracking-tight">
              {step === 1 ? 'Create your account' : 'Your organization'}
            </h1>
            <p className="text-[13px] text-[var(--rs-text-tertiary)] mt-1">
              {step === 1 ? 'Step 1 of 2 — Your details' : 'Step 2 of 2 — Company info'}
            </p>

            {step === 1 ? (
              <form onSubmit={handleStep1} className="mt-6 space-y-4">
                <div>
                  <label className="text-[12px] font-medium text-[var(--rs-text-secondary)] mb-1.5 block">Full name</label>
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
                  <label className="text-[12px] font-medium text-[var(--rs-text-secondary)] mb-1.5 block">Work email</label>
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
                  <label className="text-[12px] font-medium text-[var(--rs-text-secondary)] mb-1.5 block">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rs-input"
                    placeholder="Min 8 characters"
                    required
                    minLength={8}
                  />
                </div>

                {error && (
                  <div className="rounded-[var(--radius-md)] bg-[var(--rs-critical-wash)] border border-red-200 px-3 py-2.5">
                    <p className="text-[12px] text-red-700">{error}</p>
                  </div>
                )}

                <button type="submit" className="rs-btn rs-btn-primary w-full">
                  Continue
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="mt-6 space-y-4">
                <div>
                  <label className="text-[12px] font-medium text-[var(--rs-text-secondary)] mb-1.5 block">Company name</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="rs-input"
                    placeholder="Acme Corp"
                    required
                    autoFocus
                  />
                </div>
                <div>
                  <label className="text-[12px] font-medium text-[var(--rs-text-secondary)] mb-1.5 block">Industry</label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="rs-input"
                    required
                  >
                    <option value="">Select industry</option>
                    {INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[12px] font-medium text-[var(--rs-text-secondary)] mb-1.5 block">Employees</label>
                  <select
                    value={employeeCount}
                    onChange={(e) => setEmployeeCount(e.target.value)}
                    className="rs-input"
                    required
                  >
                    <option value="">Select range</option>
                    {SIZES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {error && (
                  <div className="rounded-[var(--radius-md)] bg-[var(--rs-critical-wash)] border border-red-200 px-3 py-2.5">
                    <p className="text-[12px] text-red-700">{error}</p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => { setStep(1); setError(''); }}
                    className="rs-btn rs-btn-secondary flex-1"
                  >
                    Back
                  </button>
                  <button type="submit" disabled={loading} className="rs-btn rs-btn-primary flex-[2]">
                    {loading ? (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      'Create Account'
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          <p className="text-center mt-6 text-[13px] text-white/40">
            Already have an account?{' '}
            <Link href="/login" className="text-[var(--rs-teal)] font-medium hover:text-[var(--rs-teal-light)] transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
