import type { DailySnapshot, Platform, PlanType } from '../types/subscription';

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function logistic(t: number, plateau: number, k: number, midpoint: number): number {
  return plateau / (1 + Math.exp(-k * (t - midpoint)));
}

// スパイクイベント定義（今日からの日数オフセット）
const SPIKE_EVENTS = [
  { offset: -155, durationDays: 3, newMultiplier: 5.0, cancelMultiplier: 0.8, label: 'Product Hunt' },
  { offset: -90,  durationDays: 5, newMultiplier: 4.0, cancelMultiplier: 0.6, label: 'Black Friday' },
  { offset: -45,  durationDays: 2, newMultiplier: 0.5, cancelMultiplier: 3.5, label: 'Outage' },
  { offset: -10,  durationDays: 2, newMultiplier: 3.0, cancelMultiplier: 0.9, label: 'Influencer' },
];

interface SegmentConfig {
  platform: Platform;
  planType: PlanType;
  plateau: number;
  startActive: number;
  k: number;
  midpoint: number;
  priceMonthly: number; // 円
}

const SEGMENTS: SegmentConfig[] = [
  { platform: 'ios',     planType: 'monthly', plateau: 8500,  startActive: 3500, k: 0.035, midpoint: 90, priceMonthly: 980 },
  { platform: 'ios',     planType: 'annual',  plateau: 3200,  startActive: 1200, k: 0.030, midpoint: 95, priceMonthly: Math.round(7800 / 12) },
  { platform: 'android', planType: 'monthly', plateau: 6800,  startActive: 2800, k: 0.032, midpoint: 88, priceMonthly: 980 },
  { platform: 'android', planType: 'annual',  plateau: 2500,  startActive: 900,  k: 0.028, midpoint: 92, priceMonthly: Math.round(7800 / 12) },
];

const TOTAL_DAYS = 180;

function getToday(): Date {
  return new Date('2026-03-08');
}

function dateToString(d: Date): string {
  return d.toISOString().split('T')[0];
}

function getSpikeMultipliers(dayIndex: number): { newMult: number; cancelMult: number } {
  let newMult = 1.0;
  let cancelMult = 1.0;

  for (const event of SPIKE_EVENTS) {
    const eventStart = TOTAL_DAYS - 1 + event.offset;
    const eventEnd = eventStart + event.durationDays;
    if (dayIndex >= eventStart && dayIndex < eventEnd) {
      newMult *= event.newMultiplier;
      cancelMult *= event.cancelMultiplier;
    }
  }

  return { newMult, cancelMult };
}

function generateSegmentSnapshots(seg: SegmentConfig, today: Date): DailySnapshot[] {
  const snapshots: DailySnapshot[] = [];
  const seedBase = (seg.platform === 'ios' ? 1000 : 2000) + (seg.planType === 'monthly' ? 0 : 500);

  // 前日の有効数を追跡するため、まずtarget active配列を計算
  const targetActives: number[] = [];
  for (let i = 0; i < TOTAL_DAYS; i++) {
    targetActives.push(Math.round(logistic(i, seg.plateau, seg.k, seg.midpoint)));
  }

  let prevActive = Math.max(seg.startActive, targetActives[0] - 50);

  for (let i = 0; i < TOTAL_DAYS; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - (TOTAL_DAYS - 1 - i));
    const dateStr = dateToString(date);

    const noise = 1 + (seededRandom(seedBase + i) - 0.5) * 0.4;
    const { newMult, cancelMult } = getSpikeMultipliers(i);

    // 解約計算（日次チャーン 0.06%）
    const baseCancellations = Math.round(prevActive * 0.0006 * noise * cancelMult);
    const cancellations = Math.max(0, baseCancellations);

    // 目標有効数（ロジスティック曲線）
    const targetActive = targetActives[i];

    // 新規 = 目標有効 - 前日有効 + 解約（内部整合性を保つ）
    let baseNew = targetActive - prevActive + cancellations;

    // スパイク時は新規を別途乗算（ただし解約は既に乗算済み）
    if (newMult !== 1.0) {
      baseNew = Math.round(baseNew * newMult);
    }

    const newSubscriptions = Math.max(0, baseNew);

    // 実際の有効数を更新
    const activeSubscriptions = prevActive + newSubscriptions - cancellations;
    prevActive = activeSubscriptions;

    // トライアル
    const trialConversionNoise = 0.68 + seededRandom(seedBase + i + 10000) * 0.10;
    const trialConversions = newSubscriptions;
    const trialStarts = Math.round(newSubscriptions / trialConversionNoise);

    // MRR
    const mrr = activeSubscriptions * seg.priceMonthly;

    snapshots.push({
      date: dateStr,
      platform: seg.platform,
      planType: seg.planType,
      activeSubscriptions,
      newSubscriptions,
      cancellations,
      trialStarts,
      trialConversions,
      mrr,
    });
  }

  return snapshots;
}

export function generateAllSnapshots(): DailySnapshot[] {
  const today = getToday();
  const allSnapshots: DailySnapshot[] = [];

  for (const seg of SEGMENTS) {
    allSnapshots.push(...generateSegmentSnapshots(seg, today));
  }

  // 日付順にソート
  allSnapshots.sort((a, b) => a.date.localeCompare(b.date));

  return allSnapshots;
}
