export type Platform = 'ios' | 'android';
export type PlanType = 'monthly' | 'annual';
export type DatePreset = '7d' | '30d' | '90d' | '180d' | 'custom';

export interface DailySnapshot {
  date: string;
  platform: Platform;
  planType: PlanType;
  activeSubscriptions: number;
  newSubscriptions: number;
  cancellations: number;
  trialStarts: number;
  trialConversions: number;
  mrr: number; // 円（整数）
}

export interface FilterState {
  startDate: string;
  endDate: string;
  platforms: Platform[];
  planTypes: PlanType[];
  preset: DatePreset;
}

export interface TimeSeriesPoint {
  date: string;
  activeSubscriptions: number;
  newSubscriptions: number;
  cancellations: number;
  mrr: number;
  trialConversionRate: number;
}

export interface AggregatedMetrics {
  totalActive: number;
  totalNew: number;
  totalCancellations: number;
  totalMRR: number;
  trialConversionRate: number;
  activeGrowth: number;
  newGrowth: number;
  cancellationGrowth: number;
  mrrGrowth: number;
  conversionGrowth: number;
  timeSeries: TimeSeriesPoint[];
  platformSplit: { ios: number; android: number };
}
