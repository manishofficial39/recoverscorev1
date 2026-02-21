'use client';

import { useState, useEffect } from 'react';

const TYPE_LABELS: Record<string, string> = {
  executive: 'Exec 20Q',
  workshop_60: 'Workshop',
  full_115: 'Full',
  deep: 'Full (legacy)',
};

const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
  completed: { bg: 'var(--rs-success-wash)', text: '#16A34A' },
  in_progress: { bg: 'var(--rs-info-wash)', text: '#2563EB' },
  expired: { bg: 'var(--rs-warning-wash)', text: '#CA8A04' },
  locked: { bg: 'var(--rs-critical-wash)', text: '#DC2626' },
};

export default function AdminResultsPage() {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('');
  const [filterPartner, setFilterPartner] = useState<string>('');

  useEffect(() => { loadResults(); }, []);

  const loadResults = async () => {
    const res = await fetch('/api/admin/results');
    const data = await res.json();
    setResults(data.results || []);
    setLoading(false);
  };

  // Get unique partners for filter dropdown
  const partners = [...new Set(results.map(r => r.partner).filter(p => p && p !== '—'))];

  const filtered = results.filter(r => {
    if (filterType && r.type !== filterType) return false;
    if (filterPartner && r.partner !== filterPartner) return false;
    return true;
  });

  // Stats
  const completed = filtered.filter(r => r.status === 'completed').length;
  const avgMaturity = filtered.filter(r => r.maturity).reduce((sum, r) => sum + r.maturity, 0) / (completed || 1);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[var(--rs-text-primary)]">Assessment Results</h1>
        <p className="text-[13px] text-[var(--rs-text-tertiary)] mt-0.5">
          {filtered.length} assessments · {completed} completed
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rs-card p-4">
          <p className="text-[11px] text-[var(--rs-text-tertiary)] uppercase tracking-wider">Total</p>
          <p className="text-2xl font-bold font-mono text-[var(--rs-text-primary)] mt-1">{filtered.length}</p>
        </div>
        <div className="rs-card p-4">
          <p className="text-[11px] text-[var(--rs-text-tertiary)] uppercase tracking-wider">Completed</p>
          <p className="text-2xl font-bold font-mono text-[var(--rs-success)] mt-1">{completed}</p>
        </div>
        <div className="rs-card p-4">
          <p className="text-[11px] text-[var(--rs-text-tertiary)] uppercase tracking-wider">Avg Maturity</p>
          <p className="text-2xl font-bold font-mono text-[var(--rs-teal)] mt-1">
            {completed > 0 ? avgMaturity.toFixed(2) : '—'}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="rs-input !w-auto">
          <option value="">All types</option>
          <option value="executive">Executive 20Q</option>
          <option value="workshop_60">Workshop 60</option>
          <option value="full_115">Full 115</option>
        </select>
        {partners.length > 0 && (
          <select value={filterPartner} onChange={(e) => setFilterPartner(e.target.value)} className="rs-input !w-auto">
            <option value="">All partners</option>
            {partners.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        )}
      </div>

      {/* Results table */}
      <div className="rs-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <span className="w-6 h-6 border-2 border-[var(--rs-border)] border-t-[var(--rs-teal)] rounded-full animate-spin inline-block" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-[13px] text-[var(--rs-text-tertiary)]">No results found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-[var(--rs-border)]">
                  <th className="text-left p-3 text-[11px] font-medium text-[var(--rs-text-tertiary)] uppercase tracking-wider">ID</th>
                  <th className="text-left p-3 text-[11px] font-medium text-[var(--rs-text-tertiary)] uppercase tracking-wider">Type</th>
                  <th className="text-left p-3 text-[11px] font-medium text-[var(--rs-text-tertiary)] uppercase tracking-wider">Participant</th>
                  <th className="text-left p-3 text-[11px] font-medium text-[var(--rs-text-tertiary)] uppercase tracking-wider">Company</th>
                  <th className="text-left p-3 text-[11px] font-medium text-[var(--rs-text-tertiary)] uppercase tracking-wider">Partner</th>
                  <th className="text-left p-3 text-[11px] font-medium text-[var(--rs-text-tertiary)] uppercase tracking-wider">Rating</th>
                  <th className="text-left p-3 text-[11px] font-medium text-[var(--rs-text-tertiary)] uppercase tracking-wider">Status</th>
                  <th className="text-left p-3 text-[11px] font-medium text-[var(--rs-text-tertiary)] uppercase tracking-wider">Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, i) => {
                  const s = STATUS_STYLES[r.status] || STATUS_STYLES.in_progress;
                  return (
                    <tr key={i} className="border-b border-[var(--rs-border)] last:border-0 hover:bg-[var(--rs-surface)]">
                      <td className="p-3 font-mono text-[11px] text-[var(--rs-text-secondary)]">{r.display_id || '—'}</td>
                      <td className="p-3 text-[var(--rs-text-secondary)]">{TYPE_LABELS[r.type] || r.type}</td>
                      <td className="p-3">
                        <p className="text-[var(--rs-text-primary)] font-medium">{r.participant_name}</p>
                        <p className="text-[11px] text-[var(--rs-text-tertiary)]">{r.participant_email}</p>
                      </td>
                      <td className="p-3 text-[var(--rs-text-secondary)]">{r.company}</td>
                      <td className="p-3 text-[var(--rs-text-tertiary)]">{r.partner}</td>
                      <td className="p-3">
                        {r.rating ? (
                          <span className="font-mono font-bold text-[var(--rs-teal)]">{r.rating}</span>
                        ) : (
                          <span className="text-[var(--rs-text-tertiary)]">—</span>
                        )}
                      </td>
                      <td className="p-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold capitalize" style={{ backgroundColor: s.bg, color: s.text }}>
                          {r.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-3 text-[12px] text-[var(--rs-text-tertiary)]">
                        {new Date(r.created_at).toLocaleDateString()}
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
