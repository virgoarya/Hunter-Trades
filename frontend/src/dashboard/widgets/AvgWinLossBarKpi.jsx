import WidgetCard from '../components/WidgetCard';
import { formatMoney } from '../data';

export default function AvgWinLossBarKpi({ metrics, loading }) {
  const avgWin = Math.abs(metrics?.avgWin ?? 0);
  const avgLoss = Math.abs(metrics?.avgLoss ?? 0);
  const ratio = metrics?.avgWinLossRatio ?? 0;
  const total = Math.max(avgWin + avgLoss, 1);
  const winPct = (avgWin / total) * 100;
  const lossPct = (avgLoss / total) * 100;
  return (
    <WidgetCard title="Avg Win / Loss Trade" span={3} minHeight={132} loading={loading} tooltip="Rata-rata win dibanding rata-rata loss per trade.">
      <div className="db-kpi db-kpi-stack">
        <div className="db-kpi-main">
          <div className="db-kpi-value is-neutral">{ratio >= 99 ? '∞' : ratio.toFixed(2)}</div>
          <div className="db-kpi-sub">Win/Loss ratio</div>
        </div>
        <div className="db-wl-bar-wrap">
          <div className="db-wl-labels">
            <span className="is-pos">+{formatMoney(avgWin).replace('$','')}</span>
            <span className="is-neg">-{formatMoney(avgLoss).replace('$','')}</span>
          </div>
          <div className="db-wl-track" aria-hidden="true">
            <div className="db-wl-win" style={{ width: `${winPct}%` }} />
            <div className="db-wl-loss" style={{ width: `${lossPct}%` }} />
          </div>
          <div className="db-wl-legend">
            <span className="is-pos">Avg win ${avgWin.toFixed(0)}</span>
            <span className="is-neg">Avg loss ${avgLoss.toFixed(0)}</span>
          </div>
        </div>
      </div>
    </WidgetCard>
  );
}