import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatNumber } from '../utils/formatters';
import { ChartCard } from './ChartCard';

interface PlatformSplitChartProps {
  platformSplit: { ios: number; android: number };
}

const COLORS = {
  ios: '#3b82f6',
  android: '#10b981',
};

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div className="bg-bg-elevated border border-border rounded-xl px-3 py-2 shadow-xl">
      <p className="text-sm font-semibold" style={{ color: COLORS[name as keyof typeof COLORS] }}>
        {name === 'ios' ? 'iOS' : 'Android'}
      </p>
      <p className="text-text-primary text-sm">{formatNumber(value)} users</p>
    </div>
  );
}

const legendFormatter = (value: string) => (
  <span className="text-xs text-text-secondary">{value === 'ios' ? 'iOS' : 'Android'}</span>
);

export function PlatformSplitChart({ platformSplit }: PlatformSplitChartProps) {
  const total = platformSplit.ios + platformSplit.android;
  const data = [
    { name: 'ios', value: platformSplit.ios },
    { name: 'android', value: platformSplit.android },
  ];

  const iosPercent = total > 0 ? ((platformSplit.ios / total) * 100).toFixed(1) : '0.0';
  const androidPercent = total > 0 ? ((platformSplit.android / total) * 100).toFixed(1) : '0.0';

  return (
    <ChartCard title="プラットフォーム比率" subtitle="iOS vs Android（有効サブスク）">
      <div className="flex items-center gap-4">
        <ResponsiveContainer width="60%" height={200}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={COLORS[entry.name as keyof typeof COLORS]}
                  stroke="transparent"
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        <div className="flex-1 space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span className="text-xs text-text-secondary">iOS</span>
            </div>
            <p className="text-xl font-bold text-blue-400">{iosPercent}%</p>
            <p className="text-xs text-text-muted">{formatNumber(platformSplit.ios)} users</p>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-xs text-text-secondary">Android</span>
            </div>
            <p className="text-xl font-bold text-emerald-400">{androidPercent}%</p>
            <p className="text-xs text-text-muted">{formatNumber(platformSplit.android)} users</p>
          </div>
        </div>
      </div>
    </ChartCard>
  );
}
