'use client';

import { useState, useEffect } from 'react';
import { createBrowserSupabaseClient } from '@/lib/supabase';
import RemediationCard from '@/components/RemediationCard';

const PRIORITIES = ['P0-CRITICAL', 'P1-HIGH', 'P2-MEDIUM', 'P3-LOW'];
const STATUSES = ['open', 'assigned', 'in_progress', 'resolved', 'wont_fix'];

const PRIORITY_COLORS: Record<string, string> = {
  'P0-CRITICAL': 'var(--rs-critical)',
  'P1-HIGH': 'var(--rs-warning)',
  'P2-MEDIUM': '#CA8A04',
  'P3-LOW': 'var(--rs-info)',
};

export default function RemediationsPage() {
  const supabase = createBrowserSupabaseClient();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterPriority, setFilterPriority] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string | null>(null);

  useEffect(() => {
    // Check URL params for initial filter
    const params = new URLSearchParams(window.location.search);
    const p = params.get('priority');
    const s = params.get('status');
    if (p) setFilterPriority(p);
    if (s) setFilterStatus(s);

    loadItems();
  }, []);

  const loadItems = async () => {
    const { data } = await supabase
      .from('remediations')
      .select('id, priority, gap_description, recommendation, status, ai_verified, ai_verification_rounds, assigned_to')
      .order('priority', { ascending: true })
      .order('created_at', { ascending: false });

    setItems(data || []);
    setLoading(false);
  };

  const filtered = items.filter((i) => {
    if (filterPriority && i.priority !== filterPriority) return false;
    if (filterStatus && i.status !== filterStatus) return false;
    return true;
  });

  // Count by priority
  const counts: Record<string, number> = {};
  items.forEach((i) => {
    counts[i.priority] = (counts[i.priority] || 0) + 1;
  });

  // Count by status
  const statusCounts: Record<string, number> = {};
  items.forEach((i) => {
    statusCounts[i.status] = (statusCounts[i.status] || 0) + 1;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[var(--rs-text-primary)]">Remediations</h1>
        <p className="text-[13px] text-[var(--rs-text-tertiary)] mt-0.5">
          {items.length} total items &middot; {items.filter(i => i.status !== 'resolved' && i.status !== 'wont_fix').length} open
        </p>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        {/* Priority filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="rs-section-label mr-1">Priority</span>
          <FilterChip
            label="All"
            count={items.length}
            active={!filterPriority}
            onClick={() => setFilterPriority(null)}
          />
          {PRIORITIES.map((p) => (
            <FilterChip
              key={p}
              label={p}
              count={counts[p] || 0}
              active={filterPriority === p}
              onClick={() => setFilterPriority(filterPriority === p ? null : p)}
              accentColor={PRIORITY_COLORS[p]}
            />
          ))}
        </div>

        {/* Status filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="rs-section-label mr-1">Status</span>
          <FilterChip
            label="All"
            count={items.length}
            active={!filterStatus}
            onClick={() => setFilterStatus(null)}
          />
          {STATUSES.map((s) => (
            <FilterChip
              key={s}
              label={s.replace('_', ' ')}
              count={statusCounts[s] || 0}
              active={filterStatus === s}
              onClick={() => setFilterStatus(filterStatus === s ? null : s)}
            />
          ))}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rs-card p-4">
              <div className="flex gap-3">
                <div className="rs-skeleton w-8 h-4 rounded" />
                <div className="flex-1 space-y-2">
                  <div className="rs-skeleton h-4 w-3/4 rounded" />
                  <div className="rs-skeleton h-3 w-1/2 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rs-card p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-[var(--rs-success-wash)] flex items-center justify-center mx-auto mb-4">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--rs-success)" strokeWidth="2" strokeLinecap="round">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <p className="text-sm font-medium text-[var(--rs-text-primary)]">
            {items.length === 0 ? 'No remediations yet' : 'No items match filters'}
          </p>
          <p className="text-[12px] text-[var(--rs-text-tertiary)] mt-1">
            {items.length === 0 ? 'Complete an assessment to identify gaps' : 'Try adjusting your filter criteria'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((item) => (
            <RemediationCard
              key={item.id}
              id={item.id}
              priority={item.priority}
              gapDescription={item.gap_description}
              recommendation={item.recommendation}
              status={item.status}
              aiVerified={item.ai_verified}
              aiRounds={item.ai_verification_rounds}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  label,
  count,
  active,
  onClick,
  accentColor,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
  accentColor?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold
        transition-all duration-150 capitalize
        ${active
          ? 'bg-[var(--rs-text-primary)] text-white shadow-sm'
          : 'bg-[var(--rs-card)] border border-[var(--rs-border)] text-[var(--rs-text-secondary)] hover:border-[var(--rs-text-tertiary)]'
        }
      `}
    >
      {accentColor && !active && (
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accentColor }} />
      )}
      {label}
      <span className={`${active ? 'text-white/60' : 'text-[var(--rs-text-tertiary)]'}`}>
        {count}
      </span>
    </button>
  );
}
