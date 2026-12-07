import ProGate from './ProGate';
import { formatMoney } from '../data';

function Row({ label, value, valueClass = '', sub, right }) {
  return (
    <div className="db-sum-row">
      <span className="db-sum-label">{label}</span>
      <span className={`db-sum-value ${valueClass}`}>
        {value}
        {sub ? <span className="db-sum-sub">{sub}</span> : null}
        {right || null}
      </span>
    </div>
  );
}

function pct(v, digits = 2) {
  const n = Number(v);
  if (!Number.isFinite(n)) return '0,00%';
  return `${n.toFixed(digits).replace('.', ',')}%`;
}

function money(v) {
  const n = Number(v) || 0;
  const abs = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${n < 0 ? '-' : ''}US$${abs}`;
}

export default function MetricsSummaryRail({ metrics, loading }) {
  const m = metrics || {};
  const net = Number(m.netPnl) || 0;
  const wins = Number(m.wins) || 0;
  const losses = Number(m.losses) || 0;
  const total = Number(m.totalTrades) || 0;
  const winRate = Number(m.winRate) || 0;
  const avgWin = Number(m.avgWin) || 0;
  const avgLoss = Math.abs(Number(m.avgLoss) || 0);
  // Breakeven win rate = avgLoss / (avgWin + avgLoss).  Marker = that threshold, fill = actual win rate.
  const beRate = (avgWin + avgLoss) > 0 ? (avgLoss / (avgWin + avgLoss)) * 100 : 50;
  const bePoints = Math.max(0, winRate - beRate);
  const pf = Number(m.profitFactor) || 0;
  const expectancy = total ? net / total : 0;
  const gross = (Number(m.grossProfit) || 0) + (Number(m.grossLossAbs) || 0);
  const ret = gross > 0 ? (net / gross) * 100 : 0;

  // drawdown approximations from equity curve values passed through metrics if present
  const maxDD = Number(m.maxDrawdown) || 0;
  const maxDDPct = Number(m.maxDrawdownPct) || 0;
  const curDD = Number(m.currentDrawdown) || 0;
  const curDDPct = Number(m.currentDrawdownPct) || 0;

  return (
    <aside className="db-rail">
      <div className="db-rail-card">
        <div className="db-rail-section">
          <div className="db-rail-head">
            <span className="db-rail-title">Ringkasan Performa</span>
            {loading ? <span className="db-rail-loading">memuat...</span> : null}
          </div>

          <div className="db-sum-primary">
            <div className="db-sum-primary-label">Net P&L</div>
            <div className={`db-sum-primary-value ${net > 0 ? 'is-blue' : net < 0 ? 'is-neg' : ''}`}>
              {net > 0 ? '+' : ''}{money(net)}
            </div>
          </div>

          <Row label="Return" value={`${ret >= 0 ? '+' : ''}${pct(ret)}`} valueClass={ret >= 0 ? 'is-pos' : 'is-neg'} />
          <Row label="Tingkat kemenangan" value={pct(winRate, 1)} />
          <Row label="Faktor profit" value={pf ? pf.toFixed(2).replace('.', ',') : '0,00'} />
          <Row label="Ekspektasi" value={`${expectancy >= 0 ? '+' : ''}${money(expectancy)}`} valueClass={expectancy >= 0 ? 'is-pos' : 'is-neg'} />

          <div className="db-breakeven">
            <div className="db-breakeven-top">
              <span>{bePoints.toFixed(1).replace('.', ',')} poin di atas impas</span>
              <span className="text-muted">{pct(beRate, 1)} untuk impas</span>
            </div>
            <div className="db-breakeven-track">
              <div className="db-breakeven-fill" style={{ width: `${Math.min(100, Math.max(0, winRate))}%` }} />
              <div className="db-breakeven-marker" style={{ left: `${Math.min(100, Math.max(0, beRate))}%` }} />
            </div>
            <div className="db-breakeven-scale">
              <span>0%</span><span>50%</span><span>100%</span>
            </div>
          </div>
        </div>

        <div className="db-rail-section">
          <div className="db-rail-section-title">Risiko</div>
          <Row label="Drawdown maksimum" value={money(maxDD)} sub={maxDDPct ? ` (${pct(maxDDPct)})` : ''} valueClass="is-neg" />
          <Row label="Drawdown saat ini" value={money(curDD)} sub={curDDPct ? ` (${pct(curDDPct)})` : ''} valueClass={curDD ? 'is-neg' : ''} />
          <ProGate locked label="Drawdown ekuitas maksimum" compact>
            <Row label="Drawdown ekuitas maksimum" value={money(maxDD)} valueClass="is-neg" />
          </ProGate>
          <ProGate locked label="Rasio Sharpe" compact>
            <Row label="Rasio Sharpe" value="0,00" />
          </ProGate>
          <ProGate locked label="Rasio Sortino" compact>
            <Row label="Rasio Sortino" value="0,00" />
          </ProGate>
        </div>

        <div className="db-rail-section">
          <div className="db-rail-section-title">Akun</div>
          <Row label="Saldo" value={money(Number(m.balance) || net)} />
          <Row label="Ekuitas" value={money(Number(m.equity) || net)} />
          <Row label="Deposit / Penarikan" value={`${money(Number(m.deposits) || 0)} / ${money(Number(m.withdrawals) || 0)}`} />
        </div>

        <div className="db-rail-section">
          <div className="db-rail-section-title">Transaksi</div>
          <Row
            label="Rata-rata menang / kalah"
            value={<><span className="is-pos">{money(avgWin)}</span><span className="text-muted"> / </span><span className="is-neg">{money(-avgLoss)}</span></>}
          />
          <Row label="Rata-rata tahan" value={m.avgHold || '—'} />
          <Row label="Volume" value={m.volume ? `${Number(m.volume).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lot` : '—'} />
          <Row label="Komisi / Swap" value={`${money(-(Math.abs(Number(m.commission) || 0)))} / ${money(-(Math.abs(Number(m.swap) || 0)))}`} />
        </div>
      </div>
    </aside>
  );
}
