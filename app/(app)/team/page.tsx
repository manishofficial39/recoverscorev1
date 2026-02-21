'use client';

import { useState, useEffect } from 'react';
import { createBrowserSupabaseClient } from '@/lib/supabase';

const ROLES = ['company_admin', 'member', 'viewer'];
const ROLE_LABELS: Record<string, { label: string; desc: string }> = {
  company_admin: { label: 'Admin', desc: 'Full access' },
  member: { label: 'Member', desc: 'Answer + remediate' },
  viewer: { label: 'Viewer', desc: 'Read-only' },
};

const MAX_USERS = 20;

export default function TeamPage() {
  const supabase = createBrowserSupabaseClient();
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState('');

  // Invite form
  const [showInvite, setShowInvite] = useState(false);
  const [invEmail, setInvEmail] = useState('');
  const [invName, setInvName] = useState('');
  const [invRole, setInvRole] = useState('member');
  const [inviting, setInviting] = useState(false);
  const [invError, setInvError] = useState('');
  const [invSuccess, setInvSuccess] = useState(false);

  useEffect(() => {
    loadTeam();
  }, []);

  const loadTeam = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) setCurrentUserId(user.id);

    const res = await fetch('/api/team');
    const data = await res.json();
    setMembers(data.members || []);
    setLoading(false);
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInvError('');
    setInviting(true);

    const res = await fetch('/api/team', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: invEmail, full_name: invName, role: invRole }),
    });

    const data = await res.json();
    if (!res.ok) {
      setInvError(data.error || 'Failed to invite');
      setInviting(false);
      return;
    }

    setInvSuccess(true);
    setInviting(false);
    setTimeout(() => {
      setShowInvite(false);
      setInvEmail('');
      setInvName('');
      setInvRole('member');
      setInvSuccess(false);
      loadTeam();
    }, 1500);
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    await fetch('/api/team', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, action: 'change_role', role: newRole }),
    });
    loadTeam();
  };

  const handleRemove = async (userId: string) => {
    if (!confirm('Remove this team member? They will lose access immediately.')) return;
    await fetch('/api/team', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, action: 'remove' }),
    });
    loadTeam();
  };

  const seatCount = members.length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--rs-text-primary)]">Team</h1>
          <p className="text-[13px] text-[var(--rs-text-tertiary)] mt-0.5">
            <span className="font-mono font-medium text-[var(--rs-text-secondary)]">{seatCount}</span> of{' '}
            <span className="font-mono">{MAX_USERS}</span> seats used
          </p>
        </div>

        {seatCount < MAX_USERS && (
          <button
            onClick={() => setShowInvite(!showInvite)}
            className="rs-btn rs-btn-primary rs-btn-sm"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Invite
          </button>
        )}
      </div>

      {/* Seat bar */}
      <div className="rs-card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[12px] font-medium text-[var(--rs-text-secondary)]">Seat usage</span>
          <span className="text-[11px] font-mono text-[var(--rs-text-tertiary)]">{seatCount}/{MAX_USERS}</span>
        </div>
        <div className="h-2 rounded-full bg-[var(--rs-border)] overflow-hidden">
          <div
            className="h-full rounded-full animate-progress-fill"
            style={{
              width: `${(seatCount / MAX_USERS) * 100}%`,
              backgroundColor: seatCount >= MAX_USERS ? 'var(--rs-critical)' : 'var(--rs-teal)',
            }}
          />
        </div>
      </div>

      {/* Invite form */}
      {showInvite && (
        <div className="rs-card p-5 animate-slide-up" style={{ boxShadow: 'var(--shadow-glow-teal)' }}>
          <h2 className="text-sm font-bold text-[var(--rs-text-primary)] mb-4">Invite team member</h2>

          {invSuccess ? (
            <div className="py-4 text-center">
              <div className="w-10 h-10 rounded-full bg-[var(--rs-success-wash)] flex items-center justify-center mx-auto mb-3">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--rs-success)" strokeWidth="3">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <p className="text-sm font-medium text-[var(--rs-text-primary)]">Invitation sent</p>
            </div>
          ) : (
            <form onSubmit={handleInvite} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                value={invName}
                onChange={(e) => setInvName(e.target.value)}
                className="rs-input"
                placeholder="Full name"
                required
              />
              <input
                type="email"
                value={invEmail}
                onChange={(e) => setInvEmail(e.target.value)}
                className="rs-input"
                placeholder="Email address"
                required
              />
              <select
                value={invRole}
                onChange={(e) => setInvRole(e.target.value)}
                className="rs-input"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{ROLE_LABELS[r].label} — {ROLE_LABELS[r].desc}</option>
                ))}
              </select>
              <button type="submit" disabled={inviting} className="rs-btn rs-btn-primary">
                {inviting ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : 'Send Invite'}
              </button>
              {invError && <p className="sm:col-span-4 text-[12px] text-red-600">{invError}</p>}
            </form>
          )}
        </div>
      )}

      {/* Members list */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rs-card p-4 flex items-center gap-4">
              <div className="rs-skeleton w-9 h-9 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="rs-skeleton h-4 w-32" />
                <div className="rs-skeleton h-3 w-48" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {members.map((m) => {
            const initials = m.full_name
              ? m.full_name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
              : m.email[0].toUpperCase();
            const isCurrentUser = m.id === currentUserId;
            const rl = ROLE_LABELS[m.role] || { label: m.role, desc: '' };

            return (
              <div key={m.id} className="rs-card p-4 flex items-center gap-4">
                {/* Avatar */}
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-stone-200 to-stone-300 flex items-center justify-center text-xs font-bold text-stone-600 shrink-0">
                  {initials}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold text-[var(--rs-text-primary)] truncate">{m.full_name || 'Unnamed'}</span>
                    {isCurrentUser && (
                      <span className="text-[10px] font-medium text-[var(--rs-teal)] bg-[var(--rs-teal-wash)] rounded-full px-2 py-0.5">You</span>
                    )}
                  </div>
                  <p className="text-[12px] text-[var(--rs-text-tertiary)] truncate">{m.email}</p>
                </div>

                {/* Role selector */}
                <select
                  value={m.role}
                  onChange={(e) => handleRoleChange(m.id, e.target.value)}
                  disabled={isCurrentUser}
                  className="rs-input !w-auto !py-1.5 !px-2 !text-[12px] !font-medium"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>{ROLE_LABELS[r].label}</option>
                  ))}
                </select>

                {/* Remove */}
                {!isCurrentUser && (
                  <button
                    onClick={() => handleRemove(m.id)}
                    className="p-2 text-[var(--rs-text-tertiary)] hover:text-[var(--rs-critical)] transition-colors rounded-md hover:bg-[var(--rs-critical-wash)]"
                    title="Remove member"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
