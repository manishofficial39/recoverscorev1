'use client';

import { useState, useEffect } from 'react';

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  active: { bg: 'var(--rs-success-wash)', text: '#16A34A', label: 'Active' },
  expired: { bg: 'var(--rs-warning-wash)', text: '#CA8A04', label: 'Expired' },
  revoked: { bg: 'var(--rs-critical-wash)', text: '#DC2626', label: 'Revoked' },
  exhausted: { bg: 'var(--rs-info-wash)', text: '#2563EB', label: 'Full' },
};

export default function AdminCodesPage() {
  const [codes, setCodes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  // Create form
  const [cType, setCType] = useState<'workshop_60' | 'full_115'>('workshop_60');
  const [cLabel, setCLabel] = useState('');
  const [cPartner, setCPartner] = useState('');
  const [cMax, setCMax] = useState('30');
  const [cNotes, setCNotes] = useState('');
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState<any>(null);

  useEffect(() => { loadCodes(); }, []);

  const loadCodes = async () => {
    const res = await fetch('/api/admin/codes');
    const data = await res.json();
    setCodes(data.codes || []);
    setLoading(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    const res = await fetch('/api/admin/codes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assessment_type: cType,
        company_label: cLabel,
        partner_name: cPartner || null,
        max_participants: parseInt(cMax),
        notes: cNotes || null,
      }),
    });

    const data = await res.json();
    if (data.code) {
      setCreated(data.code);
      loadCodes();
    }
    setCreating(false);
  };

  const handleRevoke = async (codeId: string) => {
    if (!confirm('Revoke this code? Participants currently in-progress will not be affected, but no new participants can use it.')) return;

    await fetch('/api/admin/codes', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code_id: codeId, action: 'revoke' }),
    });
    loadCodes();
  };

  const resetCreate = () => {
    setShowCreate(false);
    setCreated(null);
    setCLabel('');
    setCPartner('');
    setCMax('30');
    setCNotes('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--rs-text-primary)]">Access Codes</h1>
          <p className="text-[13px] text-[var(--rs-text-tertiary)] mt-0.5">
            Generate and manage assessment access codes
          </p>
        </div>
        <button onClick={() => setShowCreate(true)} className="rs-btn rs-btn-primary rs-btn-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Generate Code
        </button>
      </div>

      {/* Create form */}
      {showCreate && (
        <div className="rs-card p-6 animate-slide-up" style={{ boxShadow: 'var(--shadow-glow-teal)' }}>
          {created ? (
            <div className="text-center py-4">
              <div className="w-12 h-12 rounded-full bg-[var(--rs-success-wash)] flex items-center justify-center mx-auto mb-3">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--rs-success)" strokeWidth="3">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <p className="text-sm font-medium text-[var(--rs-text-primary)]">Code Generated</p>
              <div className="mt-4 py-4 px-6 rounded-[var(--radius-lg)] bg-[var(--rs-navy)] inline-block">
                <p className="text-3xl font-mono font-bold text-[var(--rs-teal)] tracking-[0.2em]">
                  {created.code}
                </p>
              </div>
              <p className="text-[12px] text-[var(--rs-text-tertiary)] mt-3">
                {created.assessment_type === 'workshop_60' ? 'Workshop' : 'Full'} · Expires {new Date(created.expires_at).toLocaleString()} · {created.max_participants} participants max
              </p>
              <div className="flex justify-center gap-3 mt-4">
                <button
                  onClick={() => navigator.clipboard.writeText(created.code)}
                  className="rs-btn rs-btn-secondary rs-btn-sm"
                >
                  Copy Code
                </button>
                <button onClick={resetCreate} className="rs-btn rs-btn-ghost rs-btn-sm">
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleCreate} className="space-y-4">
              <h2 className="text-sm font-bold text-[var(--rs-text-primary)]">Generate Access Code</h2>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => { setCType('workshop_60'); setCMax('30'); }}
                  className={`rs-card rs-card-interactive p-3 text-left ${cType === 'workshop_60' ? 'border-[var(--rs-teal)] bg-[var(--rs-teal-wash)]' : ''}`}
                >
                  <p className="text-sm font-medium text-[var(--rs-text-primary)]">Workshop 60</p>
                  <p className="text-[11px] text-[var(--rs-text-tertiary)]">48h expiry · Group</p>
                </button>
                <button
                  type="button"
                  onClick={() => { setCType('full_115'); setCMax('5'); }}
                  className={`rs-card rs-card-interactive p-3 text-left ${cType === 'full_115' ? 'border-[var(--rs-teal)] bg-[var(--rs-teal-wash)]' : ''}`}
                >
                  <p className="text-sm font-medium text-[var(--rs-text-primary)]">Full 115</p>
                  <p className="text-[11px] text-[var(--rs-text-tertiary)]">72h expiry · Individual</p>
                </button>
              </div>

              <div>
                <label className="rs-label block mb-1.5">Client / Cohort name</label>
                <input type="text" value={cLabel} onChange={(e) => setCLabel(e.target.value)} className="rs-input" placeholder="Acme Corp - Feb 2026" required />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="rs-label block mb-1.5">Partner name</label>
                  <input type="text" value={cPartner} onChange={(e) => setCPartner(e.target.value)} className="rs-input" placeholder="Optional" />
                </div>
                <div>
                  <label className="rs-label block mb-1.5">Max participants</label>
                  <input type="number" value={cMax} onChange={(e) => setCMax(e.target.value)} className="rs-input" min="1" max="100" required />
                </div>
              </div>

              <div>
                <label className="rs-label block mb-1.5">Notes <span className="text-[var(--rs-text-tertiary)]">(optional)</span></label>
                <textarea value={cNotes} onChange={(e) => setCNotes(e.target.value)} className="rs-input !h-16 resize-none" placeholder="Internal notes about this assessment" />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={resetCreate} className="rs-btn rs-btn-secondary rs-btn-sm">Cancel</button>
                <button type="submit" disabled={creating} className="rs-btn rs-btn-primary rs-btn-sm">
                  {creating ? 'Generating...' : 'Generate'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Codes table */}
      <div className="rs-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <span className="w-6 h-6 border-2 border-[var(--rs-border)] border-t-[var(--rs-teal)] rounded-full animate-spin inline-block" />
          </div>
        ) : codes.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-[13px] text-[var(--rs-text-tertiary)]">No access codes yet. Generate one to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-[var(--rs-border)]">
                  <th className="text-left p-3 text-[11px] font-medium text-[var(--rs-text-tertiary)] uppercase tracking-wider">Code</th>
                  <th className="text-left p-3 text-[11px] font-medium text-[var(--rs-text-tertiary)] uppercase tracking-wider">Type</th>
                  <th className="text-left p-3 text-[11px] font-medium text-[var(--rs-text-tertiary)] uppercase tracking-wider">Client</th>
                  <th className="text-left p-3 text-[11px] font-medium text-[var(--rs-text-tertiary)] uppercase tracking-wider">Partner</th>
                  <th className="text-left p-3 text-[11px] font-medium text-[var(--rs-text-tertiary)] uppercase tracking-wider">Usage</th>
                  <th className="text-left p-3 text-[11px] font-medium text-[var(--rs-text-tertiary)] uppercase tracking-wider">Expires</th>
                  <th className="text-left p-3 text-[11px] font-medium text-[var(--rs-text-tertiary)] uppercase tracking-wider">Status</th>
                  <th className="text-right p-3"></th>
                </tr>
              </thead>
              <tbody>
                {codes.map((c) => {
                  const s = STATUS_STYLES[c.status] || STATUS_STYLES.expired;
                  return (
                    <tr key={c.id} className="border-b border-[var(--rs-border)] last:border-0 hover:bg-[var(--rs-surface)]">
                      <td className="p-3 font-mono font-bold text-[var(--rs-text-primary)] tracking-wider">{c.code}</td>
                      <td className="p-3 text-[var(--rs-text-secondary)]">{c.assessment_type === 'workshop_60' ? 'Workshop' : 'Full'}</td>
                      <td className="p-3 text-[var(--rs-text-primary)] font-medium">{c.company_label}</td>
                      <td className="p-3 text-[var(--rs-text-tertiary)]">{c.partner_name || '—'}</td>
                      <td className="p-3 font-mono text-[var(--rs-text-secondary)]">{c.activated_count}/{c.max_participants}</td>
                      <td className="p-3 text-[var(--rs-text-tertiary)] text-[12px]">{new Date(c.expires_at).toLocaleString()}</td>
                      <td className="p-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ backgroundColor: s.bg, color: s.text }}>
                          {s.label}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        {c.status === 'active' && (
                          <button
                            onClick={() => handleRevoke(c.id)}
                            className="rs-btn rs-btn-ghost rs-btn-xs text-[var(--rs-critical)]"
                          >
                            Revoke
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
