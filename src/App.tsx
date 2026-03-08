import { useState } from 'react';
import type { FilterState } from './types/subscription';
import { RAW_DATA } from './data/index';
import { useFilteredData } from './hooks/useFilteredData';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { MetricsGrid } from './components/MetricsGrid';
import { MRRChart } from './components/MRRChart';
import { SubscriptionsChart } from './components/SubscriptionsChart';
import { ConversionChart } from './components/ConversionChart';
import { PlatformSplitChart } from './components/PlatformSplitChart';

function getInitialFilters(): FilterState {
  const end = new Date('2026-03-08');
  const start = new Date('2026-03-08');
  start.setDate(start.getDate() - 29); // デフォルト30日
  return {
    startDate: start.toISOString().split('T')[0],
    endDate: end.toISOString().split('T')[0],
    platforms: [],
    planTypes: [],
    preset: '30d',
  };
}

export function App() {
  const [filters, setFilters] = useState<FilterState>(getInitialFilters);
  const metrics = useFilteredData(RAW_DATA, filters);

  return (
    <div className="min-h-screen bg-bg-base text-text-primary">
      <Header />
      <FilterBar filters={filters} onFiltersChange={setFilters} />

      <main className="px-8 py-6 max-w-[1600px] mx-auto">
        {/* KPI グリッド */}
        <section className="mb-6">
          <MetricsGrid metrics={metrics} />
        </section>

        {/* チャート グリッド */}
        <section className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-4">
          <MRRChart timeSeries={metrics.timeSeries} />
          <SubscriptionsChart timeSeries={metrics.timeSeries} />
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <ConversionChart
            timeSeries={metrics.timeSeries}
            avgConversionRate={metrics.trialConversionRate}
          />
          <PlatformSplitChart platformSplit={metrics.platformSplit} />
        </section>
      </main>
    </div>
  );
}
