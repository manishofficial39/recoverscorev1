'use client';

import { useState, useEffect } from 'react';
import { createBrowserSupabaseClient } from '@/lib/supabase';

export default function SettingsPage() {
  const supabase = createBrowserSupabaseClient();
  const [profile, setProfile] = useState<any>(null);
  const [company, setCompany] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // GDPR
  const [deleteInput, setDeleteInput] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    // Check URL for GDPR cancel action
    const params = new URLSearchParams(window.location.search);
    if (params.get('action') === 'cancel_deletion') {
      handleCancelDeletion();
    }
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: p } = await supabase
      .from('users')
      .select('*, companies(*)')
      .eq('id', user.id)
      .single();

    if (p) {
      setProfile(p);
      setCompany(p.companies);
    }
    setLoading(false);
  };

  const handleRequestDeletion = async () => {
    if (deleteInput !== company?.name) return;
    setDeleting(true);
    setDeleteError('');

    const res = await fetch('/api/gdpr', { method: 'POST' });
    const data = await res.json();

    if (!res.ok) {
      setDeleteError(data.error || 'Failed to request deletion');
      setDeleting(false);
      return;
    }
    setDeleting(false);
    setDeleteInput('');
    loadProfile();
  };

  const handleCancelDeletion = async () => {
    setCancelling(true);
    await fetch('/api/gdpr', { method: 'DELETE' });
    setCancelling(false);
    loadProfile();
  };

  const isPendingDeletion = company?.deleted_at != null;
  const deletionDate = isPendingDeletion
    ? new Date(new Date(company.deleted_at).getTime() + 30 * 24 * 60 * 60 * 1000)
    : null;

  if (loading) {
    return (
      <div className="space-y-6 max-w-2xl">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rs-card p-6 space-y-3">
            <div className="rs-skeleton h-4 w-24" />
            <div className="rs-skeleton h-3 w-64" />
            <div className="rs-skeleton h-3 w-48" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl animate-fade-in">
      <h1 className="text-xl font-bold tracking-tight text-[var(--rs-text-primary)]">Settings</h1>

      {/* Pending deletion banner */}
      {isPendingDeletion && (
        <div className="rounded-[var(--radius-lg)] overflow-hidden" style={{ boxShadow: 'var(--shadow-glow-red)' }}>
          <div className="bg-red-600 px-5 py-3 flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span className="text-sm font-semibold text-white">Deletion in progress</span>
          </div>
          <div className="bg-[var(--rs-critical-wash)] border border-red-200 border-t-0 px-5 py-4">
            <p className="text-sm text-[var(--rs-text-secondary)]">
              All data will be permanently deleted on{' '}
              <span className="font-semibold text-[var(--rs-text-primary)]">
                {deletionDate?.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
              . The 30-day cooling-off period is active.
            </p>
            <button
              onClick={handleCancelDeletion}
              disabled={cancelling}
              className="rs-btn rs-btn-danger rs-btn-sm mt-3"
            >
              {cancelling ? 'Cancelling...' : 'Cancel Deletion'}
            </button>
          </div>
        </div>
      )}

      {/* Profile */}
      <div className="rs-card p-6">
        <span className="rs-section-label">Profile</span>
        <div className="mt-4 space-y-4">
          <InfoRow label="Name" value={profile?.full_name || '—'} />
          <InfoRow label="Email" value={profile?.email || '—'} />
          <InfoRow label="Role" value={
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rs-teal-wash)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--rs-teal)]">
              {(profile?.role || 'member').replace('_', ' ')}
            </span>
          } />
          <InfoRow
            label="Joined"
            value={profile?.activated_at
              ? new Date(profile.activated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
              : '—'
            }
          />
        </div>
      </div>

      {/* Company */}
      <div className="rs-card p-6">
        <span className="rs-section-label">Organization</span>
        <div className="mt-4 space-y-4">
          <InfoRow label="Company" value={company?.name || '—'} />
          <InfoRow label="Industry" value={company?.industry || '—'} />
          <InfoRow label="Employees" value={company?.employee_count || '—'} />
          <InfoRow
            label="Tier"
            value={
              <span className="inline-flex items-center rounded-full bg-[var(--rs-surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--rs-text-secondary)]">
                {company?.tier || 'Free'}
              </span>
            }
          />
        </div>
      </div>

      {/* GDPR Deletion */}
      {profile?.role === 'company_admin' && !isPendingDeletion && (
        <div className="rs-card p-6 border-red-200">
          <span className="rs-section-label text-[var(--rs-critical)]">Danger Zone</span>
          <p className="mt-3 text-[13px] text-[var(--rs-text-secondary)] leading-relaxed">
            Request permanent deletion of all company data including assessments, scores, remediations, and team members. A 30-day cooling-off period applies — you can cancel any time before final deletion.
          </p>

          <div className="mt-4 p-4 rounded-[var(--radius-md)] bg-[var(--rs-surface)] border border-[var(--rs-border)]">
            <label className="text-[12px] font-medium text-[var(--rs-text-secondary)] mb-2 block">
              Type <span className="font-mono font-bold text-[var(--rs-text-primary)]">{company?.name}</span> to confirm
            </label>
            <input
              type="text"
              value={deleteInput}
              onChange={(e) => setDeleteInput(e.target.value)}
              className="rs-input !border-red-200 focus:!border-red-500 focus:!shadow-[0_0_0_3px_rgba(220,38,38,0.1)]"
              placeholder="Company name"
            />
          </div>

          {deleteError && (
            <p className="mt-2 text-[12px] text-red-600">{deleteError}</p>
          )}

          <button
            onClick={handleRequestDeletion}
            disabled={deleteInput !== company?.name || deleting}
            className="rs-btn rs-btn-danger rs-btn-sm mt-4"
          >
            {deleting ? 'Processing...' : 'Request Data Deletion'}
          </button>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-[13px] text-[var(--rs-text-tertiary)]">{label}</span>
      <span className="text-[13px] font-medium text-[var(--rs-text-primary)]">{value}</span>
    </div>
  );
}
