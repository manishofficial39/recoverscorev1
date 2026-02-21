'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createBrowserSupabaseClient } from '@/lib/supabase';

export default function LoginPage() {
  const router = useRouter();
  const supabase = createBrowserSupabaseClient();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'password' | 'magic'>('password');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [magicSent, setMagicSent] = useState(false);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }
    router.push('/dashboard');
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }
    setMagicSent(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[var(--rs-navy)] flex">
      {/* Left: Brand panel */}
      <div className="hidden lg:flex lg:w-[45%] flex-col justify-between p-12">
        <Link href="/" className="text-lg font-bold text-white tracking-tight">
          Recover<span className="text-[var(--rs-teal)]">Score</span>
        </Link>
        <div>
          <h2 className="text-3xl font-bold text-white leading-tight tracking-tight">
            The credit rating system
            <br />
            <span className="text-[var(--rs-teal)]">for ransomware recoverability</span>
          </h2>
          <p className="mt-4 text-sm text-white/40 leading-relaxed max-w-sm">
            Assess your organization&rsquo;s ransomware recovery readiness with an AAA-to-D rating that boards, insurers, and auditors understand.
          </p>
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
            <h1 className="text-xl font-bold text-[var(--rs-text-primary)] tracking-tight">Sign in</h1>
            <p className="text-[13px] text-[var(--rs-text-tertiary)] mt-1">
              Welcome back. Access your recovery assessment.
            </p>

            {/* Mode toggle */}
            <div className="mt-6 flex rounded-[var(--radius-md)] bg-[var(--rs-surface)] p-1">
              <button
                onClick={() => { setMode('password'); setError(''); setMagicSent(false); }}
                className={`flex-1 text-[12px] font-semibold py-2 rounded-md transition-all ${
                  mode === 'password' ? 'bg-white text-[var(--rs-text-primary)] shadow-sm' : 'text-[var(--rs-text-tertiary)]'
                }`}
              >
                Password
              </button>
              <button
                onClick={() => { setMode('magic'); setError(''); }}
                className={`flex-1 text-[12px] font-semibold py-2 rounded-md transition-all ${
                  mode === 'magic' ? 'bg-white text-[var(--rs-text-primary)] shadow-sm' : 'text-[var(--rs-text-tertiary)]'
                }`}
              >
                Magic Link
              </button>
            </div>

            {magicSent ? (
              <div className="mt-6 text-center py-6">
                <div className="w-12 h-12 rounded-full bg-[var(--rs-teal-wash)] flex items-center justify-center mx-auto mb-4">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--rs-teal)" strokeWidth="2" strokeLinecap="round">
                    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-[var(--rs-text-primary)]">Check your email</p>
                <p className="text-[12px] text-[var(--rs-text-tertiary)] mt-1">
                  We sent a sign-in link to <span className="font-medium text-[var(--rs-text-secondary)]">{email}</span>
                </p>
              </div>
            ) : (
              <form onSubmit={mode === 'password' ? handlePasswordLogin : handleMagicLink} className="mt-6 space-y-4">
                <div>
                  <label className="text-[12px] font-medium text-[var(--rs-text-secondary)] mb-1.5 block">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rs-input"
                    placeholder="you@company.com"
                    required
                    autoFocus
                  />
                </div>

                {mode === 'password' && (
                  <div>
                    <label className="text-[12px] font-medium text-[var(--rs-text-secondary)] mb-1.5 block">Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="rs-input"
                      placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                      required
                    />
                  </div>
                )}

                {error && (
                  <div className="rounded-[var(--radius-md)] bg-[var(--rs-critical-wash)] border border-red-200 px-3 py-2.5">
                    <p className="text-[12px] text-red-700">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="rs-btn rs-btn-primary w-full"
                >
                  {loading ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : mode === 'password' ? (
                    'Sign In'
                  ) : (
                    'Send Magic Link'
                  )}
                </button>
              </form>
            )}
          </div>

          <p className="text-center mt-6 text-[13px] text-white/40">
            Don&rsquo;t have an account?{' '}
            <Link href="/register" className="text-[var(--rs-teal)] font-medium hover:text-[var(--rs-teal-light)] transition-colors">
              Get started free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
