import WidgetCard from '../components/WidgetCard';

export default function ProfitFactorRingKpi({ metrics, loading }) {
  const pf = metrics?.profitFactor ?? 0;
  const display = pf >= 99 ? '∞' : pf.toFixed(2);
  // map pf 0..3 to 0..100%
  const pct = Math.max(0, Math.min(pf / 3, 1));
  const r = 28;
  const c = 2 * Math.PI * r;
  const dash = c * pct;
  const color = pf >= 1.5 ? 'var(--color-pos-soft)' : pf >= 1 ? 'var(--color-warning)' : 'var(--color-neg-soft)';
  return (
    <WidgetCard title="Profit Factor" span={3} minHeight={132} loading={loading} tooltip="Gross profit dibagi gross loss. > 1 berarti profitable.">
      <div className="db-kpi">
        <div className="db-kpi-main">
          <div className="db-kpi-value" style={{ color }}>{display}</div>
          <div className="db-kpi-sub">Target: 1.75+</div>
        </div>
        <div className="db-kpi-side db-ring-side">
          <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
            <circle cx="36" cy="36" r={r} fill="none" stroke="var(--color-line-strong)" strokeWidth="8" />
            <circle
              cx="36" cy="36" r={r}
              fill="none"
              stroke={color}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${dash} ${c - dash}`}
              transform="rotate(-90 36 36)"
            />
            <text x="36" y="39" textAnchor="middle" fontSize="11" fill="var(--color-text-dim)" fontWeight="700">{Math.round(pct * 100)}%</text>
          </svg>
        </div>
      </div>
    </WidgetCard>
  );
}