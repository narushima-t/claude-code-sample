import { Activity } from 'lucide-react';

export function Header() {
  const today = new Date('2026-03-08');
  const dateStr = today.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  });

  return (
    <header className="flex items-center justify-between px-8 py-5 border-b border-border bg-bg-card">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-blue-500/20 text-blue-400">
          <Activity size={20} />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-text-primary leading-none">
            Subscription Dashboard
          </h1>
          <p className="text-xs text-text-secondary mt-0.5">モバイルアプリ サブスク管理</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm text-text-secondary">{dateStr}</span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-medium border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Live Demo
        </span>
      </div>
    </header>
  );
}
