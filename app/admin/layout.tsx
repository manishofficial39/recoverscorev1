'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push('/login');
      return;
    }

    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'company_admin') {
      router.push('/dashboard');
      return;
    }

    setAuthorized(true);
    setLoading(false);
  };

  if (loading || !authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--rs-surface)' }}>
        <span className="w-8 h-8 border-3 border-[var(--rs-border)] border-t-[var(--rs-teal)] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--rs-surface)' }}>
      <header className="border-b border-[var(--rs-border)] bg-[var(--rs-card)]">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/admin/codes" className="text-sm font-bold text-[var(--rs-text-primary)] tracking-tight">
              Recover<span className="text-[var(--rs-teal)]">Score</span>
              <span className="text-[10px] font-normal text-[var(--rs-text-tertiary)] ml-2">Admin</span>
            </Link>
            <nav className="flex items-center gap-4">
              <Link href="/admin/codes" className="text-[13px] text-[var(--rs-text-secondary)] hover:text-[var(--rs-text-primary)]">
                Access Codes
              </Link>
              <Link href="/admin/results" className="text-[13px] text-[var(--rs-text-secondary)] hover:text-[var(--rs-text-primary)]">
                Results
              </Link>
            </nav>
          </div>
          <Link href="/dashboard" className="text-[12px] text-[var(--rs-teal)] hover:underline">
            ← Back to Dashboard
          </Link>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  );
}
