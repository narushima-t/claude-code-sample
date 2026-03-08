import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import type { TimeSeriesPoint } from '../types/subscription';
import { formatDate, formatPercent } from '../utils/formatters';
import { ChartCard } from './ChartCard';

interface ConversionChartProps {
  timeSeries: TimeSeriesPoint[];
  avgConversionRate: number;
}

function downsample(data: TimeSeriesPoint[], maxPoints = 60): TimeSeriesPoint[] {
  if (data.length <= maxPoints) return data;
  const step = Math.ceil(data.length / maxPoints);
  return data.filter((_, i) => i % step === 0 || i === data.length - 1);
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg-elevated border border-border rounded-xl px-3 py-2 shadow-xl">
      <p className="text-xs text-text-secondary mb-1">{formatDate(label)}</p>
      <p className="text-sm font-semibold text-purple-400">
        {formatPercent(payload[0]?.value ?? 0)}
      </p>
    </div>
  );
}

export function ConversionChart({ timeSeries, avgConversionRate }: ConversionChartProps) {
  const data = downsample(timeSeries).map((pt) => ({
    date: pt.date,
    rate: pt.trialConversionRate,
  }));

  return (
    <ChartCard title="トライアル転換率" subtitle="trial → paid conversion rate">
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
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
            tickFormatter={(v) => formatPercent(v, 0)}
            tick={{ fontSize: 11, fill: '#8892a4' }}
            axisLine={false}
            tickLine={false}
            domain={[0, 1]}
            width={40}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine
            y={avgConversionRate}
            stroke="#8b5cf6"
            strokeDasharray="4 2"
            strokeOpacity={0.5}
          />
          <Line
            type="monotone"
            dataKey="rate"
            stroke="#8b5cf6"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: '#8b5cf6', strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
