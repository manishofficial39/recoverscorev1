'use client';

import { useState } from 'react';
import { createBrowserSupabaseClient } from '@/lib/supabase';

interface RemediationDetailClientProps {
  remediation: any;
  teamMembers: Array<{ id: string; full_name: string; email: string }>;
  isAdmin: boolean;
  onUpdate: () => void;
}

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  open: { label: 'Open', bg: 'bg-stone-100', text: 'text-stone-600', dot: 'bg-stone-400' },
  assigned: { label: 'Assigned', bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' },
  in_progress: { label: 'In Progress', bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-500' },
  resolved: { label: 'Resolved', bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  wont_fix: { label: "Won't Fix", bg: 'bg-stone-100', text: 'text-stone-400', dot: 'bg-stone-300' },
};

export default function RemediationDetailClient({
  remediation,
  teamMembers,
  isAdmin,
  onUpdate,
}: RemediationDetailClientProps) {
  const supabase = createBrowserSupabaseClient();
  const [updating, setUpdating] = useState(false);

  const handleStatusChange = async (newStatus: string) => {
    setUpdating(true);
    await supabase
      .from('remediations')
      .update({
        status: newStatus,
        ...(newStatus === 'resolved' ? { resolved_at: new Date().toISOString() } : {}),
      })
      .eq('id', remediation.id);
    setUpdating(false);
    onUpdate();
  };

  const handleAssign = async (userId: string) => {
    setUpdating(true);
    const updates: any = { assigned_to: userId || null };
    if (userId && remediation.status === 'open') {
      updates.status = 'assigned';
    }
    await supabase.from('remediations').update(updates).eq('id', remediation.id);
    setUpdating(false);
    onUpdate();
  };

  const sc = STATUS_CONFIG[remediation.status] || STATUS_CONFIG.open;
  const isResolved = remediation.status === 'resolved' || remediation.status === 'wont_fix';

  return (
    <div className="rs-card p-5 space-y-5">
      <span className="rs-section-label">Management</span>

      {/* Status */}
      <div className="flex items-center justify-between">
        <span className="text-[13px] text-[var(--rs-text-tertiary)]">Status</span>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${sc.bg} ${sc.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
            {sc.label}
          </span>
        </div>
      </div>

      {/* Status transitions */}
      {!isResolved && (
        <div className="flex flex-wrap gap-2">
          {remediation.status === 'open' && (
            <button onClick={() => handleStatusChange('in_progress')} disabled={updating} className="rs-btn rs-btn-secondary rs-btn-xs">
              Start Work
            </button>
          )}
          {(remediation.status === 'assigned' || remediation.status === 'open') && (
            <button onClick={() => handleStatusChange('in_progress')} disabled={updating} className="rs-btn rs-btn-secondary rs-btn-xs">
              Mark In Progress
            </button>
          )}
          {remediation.status !== 'wont_fix' && (
            <button onClick={() => handleStatusChange('wont_fix')} disabled={updating} className="rs-btn rs-btn-xs text-[var(--rs-text-tertiary)] border border-[var(--rs-border)] hover:border-[var(--rs-text-tertiary)]">
              Won&apos;t Fix
            </button>
          )}
        </div>
      )}

      {remediation.status === 'wont_fix' && (
        <button onClick={() => handleStatusChange('open')} disabled={updating} className="rs-btn rs-btn-secondary rs-btn-xs">
          Reopen
        </button>
      )}

      {/* Divider */}
      <div className="h-px bg-[var(--rs-border)]" />

      {/* Assignment */}
      <div className="flex items-center justify-between">
        <span className="text-[13px] text-[var(--rs-text-tertiary)]">Assigned to</span>
        <select
          value={remediation.assigned_to || ''}
          onChange={(e) => handleAssign(e.target.value)}
          disabled={updating || isResolved}
          className="rs-input !w-auto !py-1.5 !px-2 !text-[12px] !font-medium max-w-[200px]"
        >
          <option value="">Unassigned</option>
          {teamMembers.map((m) => (
            <option key={m.id} value={m.id}>{m.full_name || m.email}</option>
          ))}
        </select>
      </div>

      {/* Resolved info */}
      {remediation.resolved_at && (
        <>
          <div className="h-px bg-[var(--rs-border)]" />
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-[var(--rs-text-tertiary)]">Resolved</span>
            <span className="text-[13px] font-medium text-[var(--rs-text-primary)]">
              {new Date(remediation.resolved_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
