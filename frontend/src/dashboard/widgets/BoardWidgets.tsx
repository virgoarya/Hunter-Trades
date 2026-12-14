import {
  AreaChart, Area, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Radar, PieChart, Pie, Cell, Tooltip, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  LineChart, Line, Legend,
} from 'recharts';

const COLORS = ['var(--color-accent-soft)', 'var(--color-pos-soft)', 'var(--color-neg-soft)', 'var(--color-violet)', 'var(--color-warning)', 'var(--color-accent-soft-line)', 'var(--color-accent-soft-line-strong)'];
const NAVY = 'var(--color-text-strong)';
const AXIS = { stroke: 'var(--color-line-strong)', tick: { fontSize: 11, fill: 'var(--color-text-dim)' } };

function Empty({ text = 'Belum ada data untuk periode ini.' }) {
  return <div className="db-empty-state">{text}</div>;
}

// 1. trade count histogram
export function TradeCountWidget({ journals, loading }) {
  const rows = journals || [];
  const byDay = new Map();
  for (const j of rows) {
    const t = new Date(j.exit_time || j.entry_time || j.created_at);
    if (Number.isNaN(t.getTime())) continue;
    const k = t.toISOString().slice(0, 10);
    byDay.set(k, (byDay.get(k) || 0) + 1);
  }
  const data = [];
  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    data.push({ label: d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }), count: byDay.get(d.toISOString().slice(0, 10)) || 0 });
  }
  const total = data.reduce((s, d) => s + d.count, 0);
  return (
    <div className="db-board-panel">
      <div className="db-board-stats">
        <div className="db-board-stat">
          <span className="db-board-stat-v">{total}</span>
          <span className="db-board-stat-l">Periode terakhir 14 hari</span>
        </div>
        <div className="db-board-stat">
          <span className="db-board-stat-v">{data.length ? (total / data.length).toFixed(1) : '0'}</span>
          <span className="db-board-stat-l">Rata-rata / hari</span>
        </div>
      </div>
      <div className="db-board-chart">
        {data.every((d) => d.count === 0) ? <Empty /> : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
              <CartesianGrid horizontal={false} stroke="var(--color-line-strong)" vertical={false} />
              <XAxis dataKey="label" minTickGap={35} tick={{ fill: 'var(--color-text-dim)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis allowDuplicatesCategory width={24} {...AXIS} tick={false} />
              <Tooltip
                contentStyle={{ background: 'var(--color-text-strong)', border: '1px solid var(--color-line-strong)', borderRadius: 8, color: 'var(--color-text-strong)', fontSize: 12 }}
                formatter={(v) => [`${v} trade`, 'Count']}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} fill="var(--color-accent-soft)" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

// 2. win streak
export function WinStreakWidget({ journals, loading }) {
  const rows = (Array.isArray(journals) ? journals : []).filter((j) => j && (j.exit_time || j.entry_time))
    .slice()
    .sort((a, b) => new Date(a.exit_time || a.entry_time) - new Date(b.exit_time || b.entry_time));
  let curW = 0, curL = 0, bestW = 0, bestL = 0;
  const byDay = new Map();
  for (const j of rows) {
    const pnl = Number(j.pnl) || 0;
    if (pnl > 0) { curW++; curL = 0; bestW = Math.max(bestW, curW); }
    else if (pnl < 0) { curL++; curW = 0; bestL = Math.max(bestL, curL); }
    const d = new Date(j.exit_time || j.entry_time || j.created_at);
    if (!Number.isNaN(d.getTime())) {
      const k = d.toISOString().slice(0, 10);
      byDay.set(k, (byDay.get(k) || 0) + pnl);
    }
  }
  const keys = Array.from(byDay.keys()).sort();
  let dCurW = 0, dCurL = 0, dBestW = 0, dBestL = 0;
  const dayMap = keys.slice(-14).map((k) => {
    const v = byDay.get(k);
    if (v > 0) { dCurW++; dCurL = 0; dBestW = Math.max(dBestW, dCurW); }
    else if (v < 0) { dCurL++; dCurW = 0; dBestL = Math.max(dBestL, dCurL); }
    else { dCurW = 0; dCurL = 0; }
    const dt = new Date(k + 'T00:00:00Z');
    return { label: dt.toLocaleDateString('en-US', { day: '2-digit', month: 'short', timeZone: 'UTC' }), v };
  });
  return (
    <div className="db-board-panel">
      <div className="db-board-streak">
        <div className="db-streak-box">
          <span className="db-streak-val is-pos">{bestW}</span>
          <span className="db-streak-l">Best win streak</span>
        </div>
        <div className="db-streak-box">
          <span className="db-streak-val is-neg">{bestL}</span>
          <span className="db-streak-l">Worst loss streak</span>
        </div>
        <div className="db-streak-box">
          <span className="db-streak-val">{dBestW}/{dBestL}</span>
          <span className="db-streak-l">Best/Worst day</span>
        </div>
      </div>
      <div className="db-board-chart db-streak-chart">
        {dayMap.length ? (
          <div className="db-streak-map">
            {dayMap.map((d, i) => (
              <span key={i} className={`db-streak-cell ${d.v > 0 ? 'w' : d.v < 0 ? 'l' : 'b'}`} title={`${d.label}: ${d.v > 0 ? '+' : ''}${d.v}`} />
            ))}
          </div>
        ) : <Empty />}
      </div>
    </div>
  );
}

// 3. balance curve (equity area)
export function BalanceCurveWidget({ journals, loading }) {
  const rows = Array.isArray(journals) ? journals : [];
  let cum = 10000;
  const data = [];
  for (const j of rows) {
    cum += Number(j.pnl) || 0;
    const d = new Date(j.exit_time || j.entry_time || j.created_at);
    data.push({
      label: Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
      equity: cum,
    });
  }
  return (
    <div className="db-board-panel">
      <div className="db-board-chart db-area-legend">
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-accent-soft)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--color-accent-soft)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid horizontal={false} stroke="var(--color-line-strong)" vertical={false} />
              <XAxis dataKey="label" minTickGap={35} tick={{ fill: 'var(--color-text-dim)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis orientation="right" tick={{ fill: 'var(--color-text-dim)', fontSize: 10 }} axisLine={false} tickLine={false} width={55} />
              <Tooltip
                contentStyle={{ background: 'var(--color-text-strong)', border: '1px solid var(--color-line-strong)', borderRadius: 8, color: 'var(--color-text-strong)', fontSize: 12 }}
                formatter={(v) => [Number(v).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }), 'Balance']}
              />
              <Area type="monotone" dataKey="equity" stroke="var(--color-accent-soft)" strokeWidth={2} fill="url(#balanceFill)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : <Empty />}
      </div>
    </div>
  );
}

// 4. symbol distribution donut
export function SymbolDistWidget({ journals, loading }) {
  const rows = journals || [];
  const map = new Map();
  for (const j of rows) {
    const s = (j.symbol || 'UNKNOWN').toUpperCase();
    map.set(s, (map.get(s) || 0) + 1);
  }
  const data = Array.from(map.entries()).map(([symbol, value]) => ({ symbol, value })).slice(0, 6);
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="db-board-panel">
      <div className="db-board-chart">
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="symbol" innerRadius="62%" outerRadius="100%" paddingAngle={1}>
                {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--color-text-strong)', border: '1px solid var(--color-line-strong)', borderRadius: 8, color: 'var(--color-text-strong)', fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        ) : <Empty />}
      </div>
      <div className="db-symbol-legend">
        {data.map((d, i) => (
          <span key={d.symbol} className="db-symbol-legend-row">
            <span style={{ background: COLORS[i % COLORS.length] }} />
            {d.symbol}
            <b>{d.value}</b>
          </span>
        ))}
      </div>
    </div>
  );
}

// 5. profit curve
export function ProfitCurveWidget({ journals, loading }) {
  const rows = Array.isArray(journals) ? journals : [];
  let cum = 0;
  const data = rows.map((j) => {
    cum += Number(j.pnl) || 0;
    const d = new Date(j.exit_time || j.entry_time || j.created_at);
    return {
      label: Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
      profit: cum,
    };
  });
  return (
    <div className="db-board-panel">
      <div className="db-board-chart">
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="profitFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-pos-soft)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--color-pos-soft)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid horizontal={false} stroke="var(--color-line-strong)" vertical={false} />
              <XAxis dataKey="label" minTickGap={35} tick={{ fill: 'var(--color-text-dim)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis orientation="right" tick={{ fill: 'var(--color-text-dim)', fontSize: 10 }} axisLine={false} tickLine={false} width={55} />
              <Tooltip
                contentStyle={{ background: 'var(--color-text-strong)', border: '1px solid var(--color-line-strong)', borderRadius: 8, color: 'var(--color-text-strong)', fontSize: 12 }}
                formatter={(v) => [Number(v).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }), 'Net profit']}
              />
              <Area type="monotone" dataKey="profit" stroke="var(--color-pos-soft)" strokeWidth={2} fill="url(#profitFill)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : <Empty />}
      </div>
    </div>
  );
}

// 6. long vs short
export function LongShortWidget({ journals, loading }) {
  let lw = 0, lt = 0, sw = 0, st = 0;
  for (const j of journals || []) {
    const side = String(j.position || '').toUpperCase();
    const isLong = side === 'LONG' || side === 'BUY';
    const isShort = side === 'SHORT' || side === 'SELL';
    const win = (Number(j.pnl) || 0) > 0;
    if (isLong) { lt++; if (win) lw++; }
    else if (isShort) { st++; if (win) sw++; }
  }
  const lwr = lt ? (lw / lt) * 100 : 0;
  const swr = st ? (sw / st) * 100 : 0;
  return (
    <div className="db-board-panel">
      <div className="db-wl-chart">
        <div className="db-wl-bar-track">
          <div className="db-wl-bar-long" style={{ width: `${lt ? (lw / (lw + sw)) * 100 : 50}%` }} />
        </div>
        <div className="db-wl-labels">
          <span>Long <b className="is-pos">{lwr.toFixed(1)}%</b> <span className="text-muted">({lw}/{lt})</span></span>
          <span>Short <b className="is-neg">{swr.toFixed(1)}%</b> <span className="text-muted">({sw}/{st})</span></span>
        </div>
        <div className="db-wl-detail">
          <span>Long Trades <b>{lt}</b></span>
          <span>Short Trades <b>{st}</b></span>
        </div>
      </div>
    </div>
  );
}
