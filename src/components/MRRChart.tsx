import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { TimeSeriesPoint } from '../types/subscription';
import { formatDate, formatChartMRR } from '../utils/formatters';
import { ChartCard } from './ChartCard';

interface MRRChartProps {
  timeSeries: TimeSeriesPoint[];
}

// データ点が多い場合に間引く（チャートのパフォーマンス最適化）
function downsample(data: TimeSeriesPoint[], maxPoints = 90): TimeSeriesPoint[] {
  if (data.length <= maxPoints) return data;
  const step = Math.ceil(data.length / maxPoints);
  return data.filter((_, i) => i % step === 0 || i === data.length - 1);
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg-elevated border border-border rounded-xl px-3 py-2 shadow-xl">
      <p className="text-xs text-text-secondary mb-1">{formatDate(label)}</p>
      <p className="text-sm font-semibold text-amber-400">{formatChartMRR(payload[0]?.value ?? 0)}</p>
    </div>
  );
}

export function MRRChart({ timeSeries }: MRRChartProps) {
  const data = downsample(timeSeries).map((pt) => ({
    date: pt.date,
    mrr: pt.mrr,
  }));

  return (
    <ChartCard title="MRR推移" subtitle="月次経常収益（円）">
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="mrrGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={formatDate}
            tick={{ fontSize: 11, fill: '#8892a4' }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tickFormatter={formatChartMRR}
            tick={{ fontSize: 11, fill: '#8892a4' }}
            axisLine={false}
            tickLine={false}
            width={64}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="mrr"
            stroke="#f59e0b"
            strokeWidth={2}
            fill="url(#mrrGrad)"
            dot={false}
            activeDot={{ r: 4, fill: '#f59e0b', strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
