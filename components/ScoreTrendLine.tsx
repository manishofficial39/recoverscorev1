'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { RATING_SCALE, maturityToRating, type Rating } from '@/lib/constants';

interface ScoreTrendLineProps {
  history: Array<{
    date: string;
    maturity: number;
    rating: string;
    isCapped: boolean;
  }>;
}

// Rating boundaries for reference lines
const BOUNDARIES = [
  { value: 4.50, label: 'AAA', color: '#0D9488' },
  { value: 3.50, label: 'A', color: '#65A30D' },
  { value: 2.50, label: 'BB', color: '#EA580C' },
  { value: 1.50, label: 'B', color: '#DC2626' },
];

export default function ScoreTrendLine({ history }: ScoreTrendLineProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={history} margin={{ top: 5, right: 5, bottom: 5, left: -15 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--rs-border-subtle)" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 10, fill: 'var(--rs-text-tertiary)' }}
          tickLine={false}
          axisLine={{ stroke: 'var(--rs-border)' }}
        />
        <YAxis
          domain={[1, 5]}
          ticks={[1, 2, 3, 4, 5]}
          tick={{ fontSize: 10, fill: 'var(--rs-text-tertiary)' }}
          tickLine={false}
          axisLine={false}
        />
        {BOUNDARIES.map((b) => (
          <ReferenceLine
            key={b.label}
            y={b.value}
            stroke={b.color}
            strokeDasharray="4 4"
            strokeOpacity={0.3}
          />
        ))}
        <Line
          type="monotone"
          dataKey="maturity"
          stroke="#0D9488"
          strokeWidth={2.5}
          dot={{ r: 4, fill: '#0D9488', strokeWidth: 2, stroke: 'white' }}
          activeDot={{ r: 6, fill: '#0D9488', strokeWidth: 2, stroke: 'white' }}
        />
        <Tooltip content={<CustomTooltip />} />
      </LineChart>
    </ResponsiveContainer>
  );
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const rating = d.rating as Rating;
  const color = RATING_SCALE[rating]?.color || '#A8A29E';

  return (
    <div className="rs-card px-3 py-2" style={{ boxShadow: 'var(--shadow-elevated)' }}>
      <p className="text-[11px] text-[var(--rs-text-tertiary)]">{d.date}</p>
      <div className="flex items-center gap-2 mt-1">
        <span
          className="text-[11px] font-mono font-bold text-white px-1.5 py-0.5 rounded"
          style={{ backgroundColor: color }}
        >
          {rating}
        </span>
        <span className="text-[13px] font-mono font-semibold text-[var(--rs-text-primary)]">
          {d.maturity.toFixed(2)}
        </span>
        {d.isCapped && (
          <span className="text-[9px] font-bold text-red-600 bg-[var(--rs-critical-wash)] rounded px-1 py-0.5">CAPPED</span>
        )}
      </div>
    </div>
  );
}
