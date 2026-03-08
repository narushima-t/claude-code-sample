import { Users, UserPlus, UserMinus, DollarSign, Zap } from 'lucide-react';
import type { AggregatedMetrics } from '../types/subscription';
import { MetricCard } from './MetricCard';
import { formatNumber, formatMRR, formatPercent } from '../utils/formatters';

interface MetricsGridProps {
  metrics: AggregatedMetrics;
}

export function MetricsGrid({ metrics }: MetricsGridProps) {
  const cards = [
    {
      title: '有効サブスク数',
      value: formatNumber(metrics.totalActive),
      growth: metrics.activeGrowth,
      icon: <Users size={20} />,
      accentColor: '#3b82f6',
      subtitle: '前期比',
    },
    {
      title: '新規サブスク',
      value: formatNumber(metrics.totalNew),
      growth: metrics.newGrowth,
      icon: <UserPlus size={20} />,
      accentColor: '#10b981',
      subtitle: '期間合計',
    },
    {
      title: '解約数',
      value: formatNumber(metrics.totalCancellations),
      growth: metrics.cancellationGrowth,
      growthInverted: true,
      icon: <UserMinus size={20} />,
      accentColor: '#ef4444',
      subtitle: '期間合計',
    },
    {
      title: 'MRR',
      value: formatMRR(metrics.totalMRR),
      growth: metrics.mrrGrowth,
      icon: <DollarSign size={20} />,
      accentColor: '#f59e0b',
      subtitle: '月次経常収益',
    },
    {
      title: 'トライアル転換率',
      value: formatPercent(metrics.trialConversionRate),
      growth: metrics.conversionGrowth,
      icon: <Zap size={20} />,
      accentColor: '#8b5cf6',
      subtitle: 'trial → paid',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {cards.map((card) => (
        <MetricCard key={card.title} {...card} />
      ))}
    </div>
  );
}
