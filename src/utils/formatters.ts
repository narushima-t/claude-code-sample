export function formatNumber(value: number): string {
  if (value >= 1_000_000) {
    return (value / 1_000_000).toFixed(1) + 'M';
  }
  if (value >= 1_000) {
    return (value / 1_000).toFixed(1) + 'K';
  }
  return value.toLocaleString('ja-JP');
}

export function formatMRR(yen: number): string {
  if (yen >= 1_000_000) {
    return '¥' + (yen / 1_000_000).toFixed(2) + 'M';
  }
  if (yen >= 1_000) {
    return '¥' + (yen / 1_000).toFixed(0) + 'K';
  }
  return '¥' + yen.toLocaleString('ja-JP');
}

export function formatPercent(value: number, decimals = 1): string {
  return (value * 100).toFixed(decimals) + '%';
}

export function formatGrowth(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return sign + value.toFixed(1) + '%';
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' });
}

export function formatDateFull(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('ja-JP', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatChartMRR(yen: number): string {
  if (yen >= 1_000_000) return '¥' + (yen / 1_000_000).toFixed(1) + 'M';
  if (yen >= 1_000) return '¥' + (yen / 1_000).toFixed(0) + 'K';
  return '¥' + yen;
}
