import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { formatGrowth } from '../utils/formatters';

interface MetricCardProps {
  title: string;
  value: string;
  growth: number;
  growthInverted?: boolean; // trueのとき: 増加=悪い（解約数など）
  icon: React.ReactNode;
  accentColor: string;
  subtitle?: string;
}

export function MetricCard({
  title,
  value,
  growth,
  growthInverted = false,
  icon,
  accentColor,
  subtitle,
}: MetricCardProps) {
  const isPositive = growthInverted ? growth < 0 : growth > 0;
  const isNeutral = growth === 0;

  const growthColor = isNeutral
    ? 'text-text-secondary'
    : isPositive
    ? 'text-emerald-400'
    : 'text-red-400';

  const GrowthIcon = isNeutral ? Minus : isPositive ? TrendingUp : TrendingDown;

  return (
    <div className="relative bg-bg-card rounded-2xl p-6 border border-border hover:border-border-light transition-colors overflow-hidden group">
      {/* アクセントグロー */}
      <div
        className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-5 group-hover:opacity-10 transition-opacity blur-2xl"
        style={{ background: accentColor }}
      />

      {/* ヘッダー */}
      <div className="flex items-center justify-between mb-4">
        <div
          className="flex items-center justify-center w-10 h-10 rounded-xl"
          style={{ background: accentColor + '20', color: accentColor }}
        >
          {icon}
        </div>
        <div className={`flex items-center gap-1 text-sm font-medium ${growthColor}`}>
          <GrowthIcon size={14} />
          <span>{formatGrowth(growth)}</span>
        </div>
      </div>

      {/* 値 */}
      <div className="mt-2">
        <p className="text-3xl font-bold text-text-primary tracking-tight">{value}</p>
        <p className="text-sm text-text-secondary mt-1">{title}</p>
        {subtitle && <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}
