import { useMemo } from 'react';
import PerformanceCalendarWidget from './PerformanceCalendarWidget';
import { buildCalendarMap, formatMoney } from '../data';
import { DashboardMetrics } from '../types';

export interface WidgetProps {
  journals: Array<Record<string, unknown>>;
  metrics: DashboardMetrics & Record<string, unknown>;
  loading?: boolean;
}

const num = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

function Stat({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  return (
    <div className="db-board-stat">
      <span className={`db-board-stat-v ${className}`}>{value}</span>
      <span className="db-board-stat-l">{label}</span>
    </div>
  );
}

export function MetricsSummaryWidget({ metrics }: WidgetProps) {
  const winRate = num(metrics.winRate);
  const pf = num(metrics.profitFactor);
  const expectancy = num(metrics.totalTrades) ? num(metrics.netPnl) / num(metrics.totalTrades) : 0;
  const ret = num(metrics.grossProfit) > 0 ? (num(metrics.netPnl) / (num(metrics.grossProfit) + num(metrics.grossLossAbs))) * 100 : 0;
  return (
    <div className="db-board-panel">
      <div className="db-board-stats">
        <Stat label="Net P&L" value={`${num(metrics.netPnl) >= 0 ? '+' : ''}${formatMoney(num(metrics.netPnl))}`} className={num(metrics.netPnl) >= 0 ? 'is-pos' : 'is-neg'} />
        <Stat label="Return" value={`${ret >= 0 ? '+' : ''}${ret.toFixed(2).replace('.', ',')}%`} className={ret >= 0 ? 'is-pos' : 'is-neg'} />
        <Stat label="Win rate" value={`${winRate.toFixed(1).replace('.', ',')}%`} />
        <Stat label="Profit factor" value={pf ? pf.toFixed(2).replace('.', ',') : '0,00'} />
        <Stat label="Ekspektasi" value={`${expectancy >= 0 ? '+' : ''}${formatMoney(expectancy)}`} className={expectancy >= 0 ? 'is-pos' : 'is-neg'} />
      </div>
    </div>
  );
}

export function RiskWidget({ metrics }: WidgetProps) {
  const rows = [
    ['Drawdown maksimum', `${num(metrics.maxDrawdownPct).toFixed(2).replace('.', ',')}%`],
    ['Drawdown saat ini', `${num(metrics.currentDrawdownPct).toFixed(2).replace('.', ',')}%`],
    ['Rasio Sharpe', metrics.sharpeRatio ? num(metrics.sharpeRatio).toFixed(2).replace('.', ',') : '—'],
    ['Rasio Sortino', metrics.sortinoRatio ? num(metrics.sortinoRatio).toFixed(2).replace('.', ',') : '—'],
  ];
  return (
    <div className="db-board-panel">
      {rows.map(([label, value]) => (
        <div className="db-sum-row" key={label}>
          <span className="db-sum-label">{label}</span>
          <span className="db-sum-value">{value}</span>
        </div>
      ))}
    </div>
  );
}

export function AccountWidget({ metrics }: WidgetProps) {
  const rows = [
    ['Saldo', formatMoney(num(metrics.balance))],
    ['Ekuitas', formatMoney(num(metrics.equity))],
    ['Deposit', formatMoney(num(metrics.deposits))],
    ['Penarikan', formatMoney(num(metrics.withdrawals))],
  ];
  return (
    <div className="db-board-panel">
      {rows.map(([label, value]) => (
        <div className="db-sum-row" key={label}>
          <span className="db-sum-label">{label}</span>
          <span className="db-sum-value">{value}</span>
        </div>
      ))}
    </div>
  );
}

export function TransactionWidget({ metrics }: WidgetProps) {
  const rows = [
    ['Rata-rata menang', formatMoney(num(metrics.avgWin))],
    ['Rata-rata kalah', formatMoney(-Math.abs(num(metrics.avgLoss)))],
    ['Rata-rata tahan', String(metrics.avgHold ?? '—')],
    ['Volume', `${num(metrics.volume).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lot`],
    ['Komisi / Swap', `${formatMoney(-Math.abs(num(metrics.commission)))} / ${formatMoney(-Math.abs(num(metrics.swap)))}`],
  ];
  return (
    <div className="db-board-panel">
      {rows.map(([label, value]) => (
        <div className="db-sum-row" key={label}>
          <span className="db-sum-label">{label}</span>
          <span className="db-sum-value">{value}</span>
        </div>
      ))}
    </div>
  );
}

export function CalendarWidget({ journals }: WidgetProps) {
  const calendarMap = useMemo(() => buildCalendarMap(journals), [journals]);
  return <PerformanceCalendarWidget calendarMap={calendarMap} />;
}
