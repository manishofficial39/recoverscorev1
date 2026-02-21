'use client';

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { DomainScore } from '@/lib/types';
import { maturityToRating, RATING_SCALE, type Rating } from '@/lib/constants';

interface DomainRadarChartProps {
  domainScores: Record<string, DomainScore>;
  activeDomains: string[];
}

export default function DomainRadarChart({ domainScores, activeDomains }: DomainRadarChartProps) {
  const data = activeDomains.map((domain) => {
    const ds = domainScores[domain];
    const label = domain.split(': ')[1] || domain;
    const shortLabel = label.length > 16 ? label.slice(0, 14) + '...' : label;
    return {
      domain: shortLabel,
      fullDomain: label,
      maturity: ds ? Number(ds.maturity) : 0,
      rating: ds ? maturityToRating(Number(ds.maturity)) : 'D',
    };
  });

  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={data} cx="50%" cy="50%" outerRadius="72%">
        <PolarGrid
          stroke="var(--rs-border)"
          strokeDasharray="3 3"
        />
        <PolarAngleAxis
          dataKey="domain"
          tick={{ fontSize: 11, fill: 'var(--rs-text-tertiary)' }}
          tickLine={false}
        />
        <PolarRadiusAxis
          domain={[0, 5]}
          tickCount={6}
          tick={{ fontSize: 10, fill: 'var(--rs-text-tertiary)' }}
          axisLine={false}
        />
        <Radar
          dataKey="maturity"
          stroke="#0D9488"
          fill="#0D9488"
          fillOpacity={0.15}
          strokeWidth={2}
          dot={{ r: 3, fill: '#0D9488', strokeWidth: 0 }}
        />
        <Tooltip content={<CustomTooltip />} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const rating = d.rating as Rating;
  const color = RATING_SCALE[rating]?.color || '#A8A29E';

  return (
    <div className="rs-card px-3 py-2" style={{ boxShadow: 'var(--shadow-elevated)' }}>
      <p className="text-[12px] font-semibold text-[var(--rs-text-primary)]">{d.fullDomain}</p>
      <div className="flex items-center gap-2 mt-1">
        <span
          className="text-[11px] font-mono font-bold text-white px-1.5 py-0.5 rounded"
          style={{ backgroundColor: color }}
        >
          {rating}
        </span>
        <span className="text-[12px] font-mono text-[var(--rs-text-secondary)]">
          {d.maturity.toFixed(2)} / 5.00
        </span>
      </div>
    </div>
  );
}
