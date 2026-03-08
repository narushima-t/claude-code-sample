import type { FilterState, Platform, PlanType, DatePreset } from '../types/subscription';

interface FilterBarProps {
  filters: FilterState;
  onFiltersChange: (f: FilterState) => void;
}

const PRESETS: { label: string; value: DatePreset; days: number }[] = [
  { label: '7D', value: '7d', days: 7 },
  { label: '30D', value: '30d', days: 30 },
  { label: '90D', value: '90d', days: 90 },
  { label: '180D', value: '180d', days: 180 },
];

function getDateRange(days: number): { startDate: string; endDate: string } {
  const end = new Date('2026-03-08');
  const start = new Date('2026-03-08');
  start.setDate(start.getDate() - (days - 1));
  return {
    startDate: start.toISOString().split('T')[0],
    endDate: end.toISOString().split('T')[0],
  };
}

export function FilterBar({ filters, onFiltersChange }: FilterBarProps) {
  const handlePreset = (preset: DatePreset, days: number) => {
    const range = getDateRange(days);
    onFiltersChange({ ...filters, ...range, preset });
  };

  const handleStartDate = (val: string) => {
    onFiltersChange({ ...filters, startDate: val, preset: 'custom' });
  };

  const handleEndDate = (val: string) => {
    onFiltersChange({ ...filters, endDate: val, preset: 'custom' });
  };

  const togglePlatform = (p: Platform) => {
    const curr = filters.platforms;
    const next = curr.includes(p) ? curr.filter((x) => x !== p) : [...curr, p];
    onFiltersChange({ ...filters, platforms: next });
  };

  const togglePlan = (pt: PlanType) => {
    const curr = filters.planTypes;
    const next = curr.includes(pt) ? curr.filter((x) => x !== pt) : [...curr, pt];
    onFiltersChange({ ...filters, planTypes: next });
  };

  const isPlatformActive = (p: Platform) =>
    filters.platforms.length === 0 || filters.platforms.includes(p);

  const isPlanActive = (pt: PlanType) =>
    filters.planTypes.length === 0 || filters.planTypes.includes(pt);

  return (
    <div className="px-8 py-4 border-b border-border bg-bg-card/50">
      <div className="flex flex-wrap items-center gap-4">
        {/* 期間プリセット */}
        <div className="flex items-center gap-1 bg-bg-base rounded-lg p-1">
          {PRESETS.map(({ label, value, days }) => (
            <button
              key={value}
              onClick={() => handlePreset(value, days)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                filters.preset === value
                  ? 'bg-blue-500 text-white shadow-sm shadow-blue-500/30'
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-elevated'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* カスタム日付 */}
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={filters.startDate}
            min="2025-09-10"
            max={filters.endDate}
            onChange={(e) => handleStartDate(e.target.value)}
            className="bg-bg-base border border-border rounded-lg px-3 py-1.5 text-sm text-text-primary focus:outline-none focus:border-blue-500 transition-colors [color-scheme:dark]"
          />
          <span className="text-text-muted text-sm">〜</span>
          <input
            type="date"
            value={filters.endDate}
            min={filters.startDate}
            max="2026-03-08"
            onChange={(e) => handleEndDate(e.target.value)}
            className="bg-bg-base border border-border rounded-lg px-3 py-1.5 text-sm text-text-primary focus:outline-none focus:border-blue-500 transition-colors [color-scheme:dark]"
          />
        </div>

        <div className="w-px h-6 bg-border" />

        {/* プラットフォーム */}
        <div className="flex items-center gap-1">
          <span className="text-xs text-text-secondary mr-1">Platform</span>
          {(
            [
              { value: 'ios' as Platform, label: ' iOS' },
              { value: 'android' as Platform, label: ' Android' },
            ] as const
          ).map(({ value, label }) => (
            <button
              key={value}
              onClick={() => togglePlatform(value)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                isPlatformActive(value)
                  ? value === 'ios'
                    ? 'bg-blue-500/15 border-blue-500/40 text-blue-400'
                    : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                  : 'bg-transparent border-border text-text-muted'
              }`}
            >
              {value === 'ios' ? (
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.523 15.341l-.96-1.663a5.866 5.866 0 0 0 .716-2.814c0-3.243-2.634-5.877-5.877-5.877a5.86 5.86 0 0 0-4.157 1.72L5.581 4.868A8.03 8.03 0 0 1 11.402 2.5c4.418 0 8 3.582 8 8 0 1.695-.527 3.268-1.43 4.564l-.449-.723zM4.07 18.228l.96 1.662A8.014 8.014 0 0 0 11.402 21.5c4.418 0 8-3.582 8-8 0-1.695-.527-3.268-1.43-4.564l-.449.723.96 1.663a5.866 5.866 0 0 1-.716 2.814c-1.07 1.863-3.062 3.118-5.365 3.118a5.86 5.86 0 0 1-4.157-1.72l-4.176 7.232zM9.5 12a2 2 0 1 0 4 0 2 2 0 0 0-4 0z" />
                </svg>
              )}
              {label}
            </button>
          ))}
        </div>

        <div className="w-px h-6 bg-border" />

        {/* プラン */}
        <div className="flex items-center gap-1">
          <span className="text-xs text-text-secondary mr-1">Plan</span>
          {(
            [
              { value: 'monthly' as PlanType, label: '月額' },
              { value: 'annual' as PlanType, label: '年額' },
            ] as const
          ).map(({ value, label }) => (
            <button
              key={value}
              onClick={() => togglePlan(value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                isPlanActive(value)
                  ? 'bg-purple-500/15 border-purple-500/40 text-purple-400'
                  : 'bg-transparent border-border text-text-muted'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
