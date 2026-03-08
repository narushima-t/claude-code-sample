import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { TimeSeriesPoint } from '../types/subscription';
import { formatDate, formatNumber } from '../utils/formatters';
import { ChartCard } from './ChartCard';

interface SubscriptionsChartProps {
  timeSeries: TimeSeriesPoint[];
}

function downsample(data: TimeSeriesPoint[], maxPoints = 60): TimeSeriesPoint[] {
  if (data.length <= maxPoints) return data;
  const step = Math.ceil(data.length / maxPoints);
  return data.filter((_, i) => i % step === 0 || i === data.length - 1);
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg-elevated border border-border rounded-xl px-3 py-2 shadow-xl min-w-[140px]">
      <p className="text-xs text-text-secondary mb-2">{formatDate(label)}</p>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center justify-between gap-4 text-sm">
          <span style={{ color: p.color }} className="font-medium">{p.name}</span>
          <span className="text-text-primary font-semibold">{formatNumber(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

const legendFormatter = (value: string) => {
  const map: Record<string, string> = {
    newSubscriptions: '新規',
    cancellations: '解約',
    activeSubscriptions: '有効数',
  };
  return <span className="text-xs text-text-secondary">{map[value] ?? value}</span>;
};

export function SubscriptionsChart({ timeSeries }: SubscriptionsChartProps) {
  const data = downsample(timeSeries).map((pt) => ({
    date: pt.date,
    newSubscriptions: pt.newSubscriptions,
    cancellations: pt.cancellations,
    activeSubscriptions: pt.activeSubscriptions,
  }));

  return (
    <ChartCard title="新規・解約推移" subtitle="期間内の新規獲得と解約">
      <ResponsiveContainer width="100%" height={220}>
        <ComposedChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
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
            yAxisId="bar"
            tick={{ fontSize: 11, fill: '#8892a4' }}
            axisLine={false}
            tickLine={false}
            width={48}
          />
          <YAxis
            yAxisId="line"
            orientation="right"
            tickFormatter={(v) => formatNumber(v)}
            tick={{ fontSize: 11, fill: '#8892a4' }}
            axisLine={false}
            tickLine={false}
            width={56}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend formatter={legendFormatter} />
          <Bar yAxisId="bar" dataKey="newSubscriptions" name="newSubscriptions" fill="#3b82f6" opacity={0.8} radius={[2, 2, 0, 0]} maxBarSize={12} />
          <Bar yAxisId="bar" dataKey="cancellations" name="cancellations" fill="#ef4444" opacity={0.8} radius={[2, 2, 0, 0]} maxBarSize={12} />
          <Line
            yAxisId="line"
            type="monotone"
            dataKey="activeSubscriptions"
            name="activeSubscriptions"
            stroke="#e2e8f0"
            strokeWidth={1.5}
            dot={false}
            strokeDasharray="4 2"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
