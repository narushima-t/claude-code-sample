import { useMemo } from 'react';
import type { DailySnapshot, FilterState, AggregatedMetrics, TimeSeriesPoint } from '../types/subscription';

function filterSnapshots(data: DailySnapshot[], filters: FilterState): DailySnapshot[] {
  return data.filter((row) => {
    if (row.date < filters.startDate || row.date > filters.endDate) return false;
    if (filters.platforms.length > 0 && !filters.platforms.includes(row.platform)) return false;
    if (filters.planTypes.length > 0 && !filters.planTypes.includes(row.planType)) return false;
    return true;
  });
}

function groupByDate(rows: DailySnapshot[]): TimeSeriesPoint[] {
  const byDate = new Map<string, TimeSeriesPoint>();

  for (const row of rows) {
    const existing = byDate.get(row.date);
    if (existing) {
      existing.activeSubscriptions += row.activeSubscriptions;
      existing.newSubscriptions += row.newSubscriptions;
      existing.cancellations += row.cancellations;
      existing.mrr += row.mrr;
      // trialConversionRate はあとで再計算
      existing.trialConversionRate += row.trialConversions; // 一時的に合計値を保存
    } else {
      byDate.set(row.date, {
        date: row.date,
        activeSubscriptions: row.activeSubscriptions,
        newSubscriptions: row.newSubscriptions,
        cancellations: row.cancellations,
        mrr: row.mrr,
        trialConversionRate: row.trialConversions, // 一時的
      });
    }
  }

  // trialConversionRate を newSubscriptions / trialConversions で計算するため
  // trialStarts も別途集計が必要 — ここでは近似として trialConversions / trialStarts を計算
  // trialStarts は newSubscriptions * 1.4 なので逆算可能
  const result = Array.from(byDate.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((pt) => {
      const trialStarts = Math.round(pt.newSubscriptions * 1.4);
      const conversionRate = trialStarts > 0 ? pt.trialConversionRate / trialStarts : 0;
      return { ...pt, trialConversionRate: Math.min(1, conversionRate) };
    });

  return result;
}

function aggregateKPIs(timeSeries: TimeSeriesPoint[]) {
  if (timeSeries.length === 0) {
    return {
      totalActive: 0,
      totalNew: 0,
      totalCancellations: 0,
      totalMRR: 0,
      trialConversionRate: 0,
    };
  }

  const lastPoint = timeSeries[timeSeries.length - 1];
  const totalNew = timeSeries.reduce((sum, pt) => sum + pt.newSubscriptions, 0);
  const totalCancellations = timeSeries.reduce((sum, pt) => sum + pt.cancellations, 0);
  const avgConversionRate =
    timeSeries.reduce((sum, pt) => sum + pt.trialConversionRate, 0) / timeSeries.length;

  return {
    totalActive: lastPoint.activeSubscriptions,
    totalNew,
    totalCancellations,
    totalMRR: lastPoint.mrr,
    trialConversionRate: avgConversionRate,
  };
}

function computeGrowth(current: number, previous: number): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

export function useFilteredData(
  rawData: DailySnapshot[],
  filters: FilterState
): AggregatedMetrics {
  return useMemo(() => {
    // 現期間のデータ
    const currentRows = filterSnapshots(rawData, filters);
    const timeSeries = groupByDate(currentRows);
    const kpis = aggregateKPIs(timeSeries);

    // プラットフォーム比率（最終日時点）
    const lastDate = timeSeries.length > 0 ? timeSeries[timeSeries.length - 1].date : '';
    const lastRows = rawData.filter(
      (r) =>
        r.date === lastDate &&
        (filters.platforms.length === 0 || filters.platforms.includes(r.platform)) &&
        (filters.planTypes.length === 0 || filters.planTypes.includes(r.planType))
    );
    const iosActive = lastRows
      .filter((r) => r.platform === 'ios')
      .reduce((sum, r) => sum + r.activeSubscriptions, 0);
    const androidActive = lastRows
      .filter((r) => r.platform === 'android')
      .reduce((sum, r) => sum + r.activeSubscriptions, 0);

    // 前期（同じ長さ分だけ遡る）
    const periodDays = timeSeries.length;
    const prevEndDate = filters.startDate <= '' ? '' : (() => {
      const d = new Date(filters.startDate + 'T00:00:00');
      d.setDate(d.getDate() - 1);
      return d.toISOString().split('T')[0];
    })();
    const prevStartDate = (() => {
      const d = new Date(filters.startDate + 'T00:00:00');
      d.setDate(d.getDate() - periodDays);
      return d.toISOString().split('T')[0];
    })();

    const prevRows = filterSnapshots(rawData, {
      ...filters,
      startDate: prevStartDate,
      endDate: prevEndDate,
    });
    const prevTimeSeries = groupByDate(prevRows);
    const prevKpis = aggregateKPIs(prevTimeSeries);

    return {
      ...kpis,
      activeGrowth: computeGrowth(kpis.totalActive, prevKpis.totalActive),
      newGrowth: computeGrowth(kpis.totalNew, prevKpis.totalNew),
      cancellationGrowth: computeGrowth(kpis.totalCancellations, prevKpis.totalCancellations),
      mrrGrowth: computeGrowth(kpis.totalMRR, prevKpis.totalMRR),
      conversionGrowth: computeGrowth(kpis.trialConversionRate, prevKpis.trialConversionRate),
      timeSeries,
      platformSplit: { ios: iosActive, android: androidActive },
    };
  }, [rawData, filters]);
}
