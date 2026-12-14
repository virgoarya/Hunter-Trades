import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { buildSessionPerformance, buildHourlyHeatmap, buildRMultipleDistribution } from '../data';

const NAVY = 'var(--color-text-strong)';
const AXIS = { stroke: 'var(--color-line-strong)', tick: { fontSize: 11, fill: 'var(--color-text-dim)' } };
const COLORS = ['var(--color-accent-soft)', 'var(--color-pos-soft)', 'var(--color-neg-soft)', 'var(--color-violet)', 'var(--color-warning)', 'var(--color-accent-soft-line)', 'var(--color-accent-soft-line-strong)'];

function fmtPnl(v) {
  return `${v >= 0 ? '+' : ''}${Number(v).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

export function RadarScoreWidget({ journals, metrics, loading }) {
  const rows = journals || [];
  let cum = 0, peak = 0, maxDD = 0;
  for (const j of rows) { cum += Number(j.pnl) || 0; if (cum > peak) peak = cum; maxDD = Math.max(maxDD, peak - cum); }
  const net = cum;
  const wins = rows.filter((j) => (Number(j.pnl) || 0) > 0).length;
  const losses = rows.filter((j) => (Number(j.pnl) || 0) < 0).length;
  const total = rows.length || 1;
  const gross = rows.reduce((s, j) => s + Math.max(0, Number(j.pnl) || 0), 0);
  const grossLoss = rows.reduce((s, j) => s + Math.abs(Math.min(0, Number(j.pnl) || 0)), 0);
  const pf = grossLoss > 0 ? gross / grossLoss : (gross > 0 ? 9.99 : 0);
  const avgWin = gross / Math.max(1, wins);
  const avgLoss = grossLoss / Math.max(1, losses);
  const ratio = avgLoss > 0 ? avgWin / avgLoss : (avgWin > 0 ? 9.99 : 0);
  const maxDDct = peak > 0 ? (maxDD / peak) * 100 : 0;
  const recovery = peak > 0 ? (net / peak) * 100 : 0;

  const score = {
    winRate: { name: 'Win %', value: Math.min(100, (rows.filter((j) => (Number(j.pnl) || 0) > 0).length / total) * 100) },
    profitFactor: { name: 'Profit Factor', value: Math.min(100, (pf / 2) * 100) },
    consistency: { name: 'Consistency', value: Math.min(100, losses ? (1 - (losses / total)) * 100 : 100) },
    recovery: { name: 'Recovery Factor', value: Math.min(100, Math.max(0, recovery * 2)) },
    drawdown: { name: 'Max Drawdown', value: Math.min(100, Math.max(0, 100 - maxDDct)) },
    expectancy: { name: 'Expectancy', value: Math.min(100, Math.max(0, 50 + (avgLoss > 0 ? (avgWin / avgLoss - 1) * 20 : 50))) },
  };
  const data = Object.values(score).map((s) => ({ subject: s.name, value: s.value, full: 100 }));
  return (
    <div className="db-board-panel">
      <div className="db-board-chart db-radar-board">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} outerRadius="72%">
            <PolarGrid stroke="var(--color-line-strong)" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--color-text-dim)', fontSize: 11 }} />
            <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
            <Radar dataKey="value" stroke="var(--color-accent-soft)" fill="var(--color-accent-soft)" fillOpacity={0.4} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <div className="db-score-mini">
        {Object.entries(score).map(([k, s]) => (
          <div key={k} className="db-score-mini-row">
            <span>{s.name}</span>
            <div className="db-score-mini-track"><div style={{ width: `${s.value}%` }} /></div>
            <b>{Math.round(s.value)}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SessionPerfWidget({ journals, loading }) {
  const data = buildSessionPerformance(journals);
  return (
    <div className="db-board-panel">
      <div className="db-board-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid horizontal={false} stroke="var(--color-line-strong)" />
            <XAxis dataKey="name" {...AXIS} />
            <YAxis width={52} {...AXIS} tickFormatter={(v) => fmtPnl(v)} />
            <Tooltip
              contentStyle={{ background: 'var(--color-text-strong)', border: '1px solid var(--color-line-strong)', borderRadius: 8, color: 'var(--color-text-strong)', fontSize: 12 }}
              formatter={(v, n, p) => [fmtPnl(v), 'P&L']}
            />
            <Bar dataKey="pnl" radius={[4, 4, 0, 0]} fill="var(--color-accent-soft)">
              {data.map((d, i) => <Cell key={i} fill={d.pnl >= 0 ? 'var(--color-accent-soft)' : 'var(--color-neg-soft)'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="db-session-list">
        {data.map((d) => (
          <div key={d.name} className="db-session-row">
            <span>{d.name}</span>
            <b className={d.pnl >= 0 ? 'is-pos' : 'is-neg'}>{fmtPnl(d.pnl)}</b>
            <span className="text-muted">{d.trades} trades · {d.wins} wins</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HourlyHeatmapWidget({ journals, loading }) {
  const { dayNames, grid } = buildHourlyHeatmap(journals);
  const flat = grid.flat();
  const max = Math.max(1, ...flat.map((v) => Math.abs(v)));
  return (
    <div className="db-board-panel">
      <div className="db-heatmap-wrap">
        <div className="db-heatmap-days">
          <span />
          {dayNames.map((d) => <span key={d}>{d}</span>)}
        </div>
        <div className="db-heatmap-grid">
          {grid.map((row, r) => (
            <div className="db-heatmap-row" key={r}>
              <span className="db-heatmap-row-label">{dayNames[r][0]}</span>
              {row.map((v, c) => {
                const abs = Math.min(1, Math.abs(v) / max);
                const bg = v > 0 ? `var(--color-pos-glow)` : v < 0 ? `var(--color-neg-soft)` : 'var(--color-neutral-soft)';
                return <div key={c} className="db-heatmap-cell" style={{ background: bg }} title={`${dayNames[r]} ${c}:00 — ${fmtPnl(v)}`} />;
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function DrawdownCurveWidget({ journals, loading }) {
  let cum = 0, peak = 0;
  const data = [];
  for (const j of (journals || [])) {
    cum += Number(j.pnl) || 0;
    if (cum > peak) peak = cum;
    const d = new Date(j.exit_time || j.entry_time || j.created_at);
    data.push({
      label: Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
      equity: cum,
      drawdown: peak - cum,
    });
  }
  return (
    <div className="db-board-panel">
      <div className="db-board-chart">
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="ddFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-neg-soft)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--color-neg-soft)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid horizontal={false} stroke="var(--color-line-strong)" />
              <XAxis dataKey="label" {...AXIS} interval="preserveStartEnd" minTickGap={24} />
              <Tooltip contentStyle={{ background: 'var(--color-text-strong)', border: '1px solid var(--color-line-strong)', borderRadius: 8, color: 'var(--color-text-strong)', fontSize: 12 }} formatter={(v) => [fmtPnl(v), 'Drawdown']} />
              <Area type="monotone" dataKey="drawdown" stroke="var(--color-neg-soft)" strokeWidth={2} fill="url(#ddFill)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : <div className="db-empty-state">Belum ada data untuk periode ini.</div>}
      </div>
    </div>
  );
}

export function RMultipleWidget({ journals, loading }) {
  const data = buildRMultipleDistribution(journals);
  return (
    <div className="db-board-panel">
      <div className="db-board-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid horizontal={false} stroke="var(--color-line-strong)" />
            <XAxis dataKey="label" {...AXIS} interval={0} tick={{ fill: 'var(--color-text-dim)', fontSize: 9, angle: -35 }} />
            <YAxis width={32} {...AXIS} />
            <Tooltip
              contentStyle={{ background: 'var(--color-text-strong)', border: '1px solid var(--color-line-strong)', borderRadius: 8, color: 'var(--color-text-strong)', fontSize: 12 }}
              formatter={(v) => [`${v} trades`, 'Count']}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {data.map((d, i) => <Cell key={i} fill={i < 2 ? 'var(--color-neg-soft)' : i > 3 ? 'var(--color-pos-soft)' : 'var(--color-accent-soft)'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function AIEdgeWidget({ journals, loading }) {
  const rows = journals || [];
  const tags = new Map();
  for (const j of rows) {
    const raw = j.tags || j.tag || '';
    const list = Array.isArray(raw) ? raw : String(raw).split(/[;,]/).map((t) => t.trim()).filter(Boolean);
    list.forEach((t) => { const c = tags.get(t) || { tag: t, count: 0, pnl: 0 }; c.count++; c.pnl += Number(j.pnl) || 0; tags.set(t, c); });
  }
  const data = Array.from(tags.values()).sort((a, b) => b.pnl - a.pnl).slice(0, 6);
  const mistakes = rows.filter((j) => (Number(j.pnl) || 0) < 0 && String(j.tags || '').toLowerCase().match(/emo|rusak|rebate|over|reaksi|nyeri|tilt/i)).length;
  return (
    <div className="db-board-panel">
      <div className="db-ai-grid">
        <div className="db-ai-metric">
          <span className="db-ai-metric-v">{data.length}</span>
          <span className="db-ai-metric-l">Tag aktif</span>
        </div>
        <div className="db-ai-metric">
          <span className="db-ai-metric-v is-neg">{mistakes}</span>
          <span className="db-ai-metric-l">Potensi kesalahan</span>
        </div>
        <div className="db-ai-metric">
          <span className="db-ai-metric-v">{rows.length}</span>
          <span className="db-ai-metric-l">Trade dibandingkan</span>
        </div>
      </div>
      <div className="db-board-chart" style={{ height: 110 }}>
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 4 }}>
              <CartesianGrid horizontal={false} stroke="var(--color-line-strong)" />
              <XAxis type="number" {...AXIS} tickFormatter={(v) => fmtPnl(v)} width={54} />
              <YAxis type="category" dataKey="tag" width={70} {...AXIS} />
              <Tooltip contentStyle={{ background: 'var(--color-text-strong)', border: '1px solid var(--color-line-strong)', borderRadius: 8, color: 'var(--color-text-strong)', fontSize: 12 }} formatter={(v) => [fmtPnl(v), 'P&L']} />
              <Bar dataKey="pnl" radius={[0, 4, 4, 0]} fill="var(--color-violet)" />
            </BarChart>
          </ResponsiveContainer>
        ) : <div className="db-empty-state">Belum ada tag journal.</div>}
      </div>
    </div>
  );
}

export function DrawdownUnderwaterWidget({ journals, loading }) {
  return <DrawdownCurveWidget journals={journals} loading={loading} />;
}
