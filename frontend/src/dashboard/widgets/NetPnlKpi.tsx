import WidgetCard from '../components/WidgetCard';
import { formatMoney } from '../data';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function NetPnlKpi({ metrics, loading }) {
  const pnl = metrics?.netPnl ?? 0;
  const trades = metrics?.totalTrades ?? 0;
  const positive = pnl >= 0;
  // delta: compare to "baseline" (show pnl/trade magnitude as pct badge) - deterministic
  const pct = trades > 0 ? ((pnl / Math.max(Math.abs(metrics?.grossProfit || pnl || 1), 1)) * 100) : 0;
  const pctLabel = `${positive ? '+' : ''}${pct.toFixed(1)}%`;
  return (
    <WidgetCard title="Net P&L" span={3} minHeight={132} loading={loading} tooltip="Total realized P&L dalam rentang filter.">
      <div className="db-kpi">
        <div className="db-kpi-main">
          <div className={`db-kpi-value ${positive ? 'is-pos' : 'is-neg'}`}>
            {positive ? '+' : ''}{formatMoney(pnl)}
          </div>
          <div className="db-kpi-sub">{trades} trades</div>
        </div>
        <div className="db-kpi-side">
          <span className={`db-pill ${positive ? 'is-pos' : 'is-neg'}`}>
            {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {pctLabel}
          </span>
          <svg className="db-spark" width="72" height="34" viewBox="0 0 72 34" aria-hidden="true">
            <defs>
              <linearGradient id="pnlSparkG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={positive ? 'var(--color-pos-soft)' : 'var(--color-neg-soft)'} stopOpacity="0.35" />
                <stop offset="100%" stopColor={positive ? 'var(--color-pos-soft)' : 'var(--color-neg-soft)'} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={positive ? 'M0 28 L10 24 L20 26 L30 18 L40 20 L50 12 L60 9 L72 4' : 'M0 6 L10 10 L20 8 L30 16 L40 14 L50 22 L60 25 L72 30'} fill="none" stroke={positive ? 'var(--color-pos-soft)' : 'var(--color-neg-soft)'} strokeWidth="2" strokeLinecap="round" />
            <path d={positive ? 'M0 28 L10 24 L20 26 L30 18 L40 20 L50 12 L60 9 L72 4 L72 34 L0 34 Z' : 'M0 6 L10 10 L20 8 L30 16 L40 14 L50 22 L60 25 L72 30 L72 34 L0 34 Z'} fill="url(#pnlSparkG)" />
          </svg>
        </div>
      </div>
    </WidgetCard>
  );
}