import WidgetCard from '../components/WidgetCard';

function polar(cx, cy, r, deg) {
  const a = (Math.PI / 180) * deg;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}
function arc(cx, cy, r, startDeg, endDeg) {
  const s = polar(cx, cy, r, startDeg);
  const e = polar(cx, cy, r, endDeg);
  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
}

export default function WinRateGaugeKpi({ metrics, loading }) {
  const wins = metrics?.wins ?? 0;
  const losses = metrics?.losses ?? 0;
  const be = metrics?.breakeven ?? 0;
  const total = Math.max(wins + losses + be, 1);
  const winRate = metrics?.winRate ?? 0;

  // semicircle from 180deg (left) to 0deg (right) in SVG coords where y down
  // We'll use 180 -> 360 (i.e. -180 to 0) mapped to top semicircle
  const start = 180;
  const sweep = 180;
  const winSweep = (wins / total) * sweep;
  const beSweep = (be / total) * sweep;
  const lossSweep = (losses / total) * sweep;
  const winEnd = start + winSweep;
  const beEnd = winEnd + beSweep;
  const lossEnd = start + sweep; // should equal beEnd + lossSweep

  const cx = 60, cy = 60, r = 46;
  const track = arc(cx, cy, r, start, 360);
  const winArc = wins > 0 ? arc(cx, cy, r, start, Math.min(winEnd, 359.9)) : null;
  const beArc = be > 0 ? arc(cx, cy, r, winEnd, Math.min(beEnd, 359.9)) : null;
  const lossArc = losses > 0 ? arc(cx, cy, r, beEnd, Math.min(lossEnd - 0.1, 359.9)) : null;

  return (
    <WidgetCard title="Trade Win %" span={3} minHeight={132} loading={loading} tooltip="Persentase trade menang dari total trade.">
      <div className="db-kpi db-kpi-gauge">
        <div className="db-kpi-main">
          <div className="db-kpi-value is-neutral">{winRate.toFixed(2)}%</div>
          <div className="db-kpi-sub">Win rate</div>
        </div>
        <div className="db-gauge-wrap">
          <svg width="120" height="72" viewBox="0 0 120 72" aria-hidden="true">
            <path d={track} fill="none" stroke="var(--color-line-strong)" strokeWidth="10" strokeLinecap="round" />
            {lossArc && <path d={lossArc} fill="none" stroke="var(--color-neg-soft)" strokeWidth="10" strokeLinecap="butt" />}
            {beArc && <path d={beArc} fill="none" stroke="var(--color-text-dim)" strokeWidth="10" strokeLinecap="butt" />}
            {winArc && <path d={winArc} fill="none" stroke="var(--color-pos-soft)" strokeWidth="10" strokeLinecap="butt" />}
            {/* round caps overlay */}
            {wins > 0 && <circle cx={polar(cx,cy,r,start).x} cy={polar(cx,cy,r,start).y} r="5" fill="var(--color-pos-soft)" />}
            {total > 0 && <circle cx={polar(cx,cy,r,359.9).x} cy={polar(cx,cy,r,359.9).y} r="5" fill={losses>0 ? 'var(--color-neg-soft)' : (be>0 ? 'var(--color-text-dim)' : 'var(--color-pos-soft)')} />}
          </svg>
          <div className="db-gauge-counts">
            <span className="is-pos">{wins}</span>
            <span className="is-muted">{be}</span>
            <span className="is-neg">{losses}</span>
          </div>
        </div>
      </div>
    </WidgetCard>
  );
}