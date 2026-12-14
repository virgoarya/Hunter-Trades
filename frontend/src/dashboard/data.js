export const DEMO_SUMMARY = {
  total_trades: 500,
  winning_trades: 312,
  losing_trades: 188,
  breakeven_trades: 0,
  total_pnl: 15904.89,
  avg_pnl: 31.81,
  best_trade: 203.81,
  worst_trade: -193.76,
  win_rate: '62.4%',
  avg_win: 112.43,
  avg_loss: -101.99,
  profit_factor: 1.83,
};

export const DEMO_EQUITY = (() => {
  // 30-day cumulative series around Dec 2026
  const pts = [];
  let cum = 0;
  const daily = [320, 180, -120, 450, 260, -80, 0, 390, -210, 520, 140, -60, 310, 0, 480, -150, 220, 670, -90, 410, 330, -240, 560, 180, 0, 290, 740, -110, 380, 260];
  for (let i = 0; i < daily.length; i++) {
    cum += daily[i];
    const d = new Date(2026, 11, i + 1); // Dec 2026
    pts.push({
      date: d.toISOString().slice(0, 10),
      label: `Dec ${i + 1}`,
      daily: daily[i],
      cumulative: cum,
    });
  }
  return pts;
})();

export const DEMO_CALENDAR = {
  month: 11, // December (0-based)
  year: 2026,
  days: {
    '2026-12-01': { pnl: 320, trades: 2 },
    '2026-12-02': { pnl: 180, trades: 3 },
    '2026-12-03': { pnl: -120, trades: 2 },
    '2026-12-04': { pnl: 450, trades: 4 },
    '2026-12-05': { pnl: 260, trades: 2 },
    '2026-12-06': { pnl: 0, trades: 0 },
    '2026-12-08': { pnl: 390, trades: 3 },
    '2026-12-09': { pnl: -210, trades: 2 },
    '2026-12-10': { pnl: 520, trades: 3 },
    '2026-12-11': { pnl: 140, trades: 1 },
    '2026-12-12': { pnl: -60, trades: 2 },
    '2026-12-13': { pnl: 0, trades: 0 },
    '2026-12-15': { pnl: 310, trades: 2 },
    '2026-12-16': { pnl: 480, trades: 3 },
    '2026-12-17': { pnl: -150, trades: 2 },
    '2026-12-18': { pnl: 220, trades: 1 },
    '2026-12-19': { pnl: 670, trades: 4 },
    '2026-12-20': { pnl: 0, trades: 0 },
    '2026-12-22': { pnl: -90, trades: 1 },
    '2026-12-23': { pnl: 410, trades: 3 },
    '2026-12-24': { pnl: 330, trades: 2 },
    '2026-12-26': { pnl: -240, trades: 2 },
    '2026-12-27': { pnl: 0, trades: 0 },
    '2026-12-29': { pnl: 560, trades: 3 },
    '2026-12-30': { pnl: 180, trades: 2 },
  },
};
export const DEMO_JOURNALS = (() => {
  const rows = [];
  const base = new Date(2026, 8, 1); // Sept 2026
  const symbols = ['XAUUSD', 'NAS100', 'EURUSD', 'BTCUSD', 'GBPUSD', 'US100'];
  const positions = ['LONG', 'SHORT'];
  // deterministic-ish spread
  for (let i = 0; i < 140; i++) {
    const dayOffset = Math.floor((i * 2) % 100);
    const entry = new Date(base);
    entry.setDate(base.getDate() + dayOffset);
    entry.setHours(8 + (i % 10), (i * 7) % 60, 0, 0);
    const win = i % 5 !== 0 && i % 7 !== 0; // ~69% win
    const pnl = win ? 40 + (i % 17) * 12 : -(25 + (i % 11) * 9);
    rows.push({
      id: `demo-${i}`,
      symbol: symbols[i % symbols.length],
      position: positions[i % 2],
      pnl,
      entry_time: entry.toISOString(),
      exit_time: new Date(entry.getTime() + (45 + (i % 90)) * 60000).toISOString(),
    });
  }
  return rows.sort((a, b) => new Date(a.entry_time) - new Date(b.entry_time));
})();

export const DEMO_RECENT_TRADES = [
  { id: 'd1', symbol: 'XAUUSD', position: 'LONG', close: '2026-12-30', pnl: 412.5, status: 'WIN' },
  { id: 'd2', symbol: 'NAS100', position: 'SHORT', close: '2026-12-30', pnl: -128.0, status: 'LOSS' },
  { id: 'd3', symbol: 'EURUSD', position: 'LONG', close: '2026-12-29', pnl: 245.3, status: 'WIN' },
  { id: 'd4', symbol: 'BTCUSD', position: 'SHORT', close: '2026-12-29', pnl: 680.0, status: 'WIN' },
  { id: 'd5', symbol: 'GBPUSD', position: 'LONG', close: '2026-12-28', pnl: -219.4, status: 'LOSS' },
  { id: 'd6', symbol: 'XAUUSD', position: 'SHORT', close: '2026-12-27', pnl: 0, status: 'BE' },
];

export const DEMO_RADAR = [
  { metric: 'Win %', value: 64, full: 100 },
  { metric: 'Profit Factor', value: 74, full: 100 },
  { metric: 'Avg Win/Loss', value: 68, full: 100 },
  { metric: 'Consistency', value: 72, full: 100 },
  { metric: 'Max Drawdown', value: 58, full: 100 },
  { metric: 'Recovery Factor', value: 81, full: 100 },
];

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export function dateKey(v) {
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
}

export function parseWinRate(v) {
  if (typeof v === 'string') return parseFloat(v.replace('%', '')) || 0;
  return num(v);
}

export function computeMetrics(journals, overviewSummary) {
  const rows = Array.isArray(journals) ? journals : [];
  const ov = overviewSummary || {};
  const hasOv = ov && (ov.total_trades !== undefined || ov.total_pnl !== undefined);

  const total = rows.length;
  const wins = rows.filter((j) => num(j.pnl) > 0);
  const losses = rows.filter((j) => num(j.pnl) < 0);
  const breakeven = rows.filter((j) => total > 0 && num(j.pnl) === 0 && (j.exit_time || j.entry_time));
  const grossProfit = wins.reduce((s, j) => s + num(j.pnl), 0);
  const grossLossAbs = Math.abs(losses.reduce((s, j) => s + num(j.pnl), 0));
  const totalPnl = rows.reduce((s, j) => s + num(j.pnl), 0);

  // When there are no journal rows, fall back to the overview aggregates (authoritative).
  const noRows = rows.length === 0;
  const oTotal = hasOv ? num(ov.total_trades) : total;
  const oWins = hasOv ? num(ov.winning_trades) : wins.length;
  const oLosses = hasOv ? num(ov.losing_trades) : losses.length;
  const rawAvgWin = noRows && hasOv ? num(ov.avg_win) : (wins.length ? grossProfit / wins.length : 0);
  const rawAvgLoss = noRows && hasOv ? Math.abs(num(ov.avg_loss)) : (losses.length ? Math.abs(losses.reduce((s, j) => s + num(j.pnl), 0) / losses.length) : 0);
  // Derive gross P&L from overview win/loss counts when no rows exist (e.g. demo mode with aggregate metrics only)
  const grossProfitDerived = noRows && hasOv ? rawAvgWin * oWins : grossProfit;
  const grossLossAbsDerived = noRows && hasOv ? Math.abs(rawAvgLoss * oLosses) : grossLossAbs;
  const pf = grossLossAbsDerived > 0
    ? grossProfitDerived / grossLossAbsDerived
    : (noRows && hasOv ? num(ov.profit_factor) : (grossProfitDerived > 0 ? 9.99 : 0));
  const ratio = Math.abs(rawAvgLoss) > 0
    ? rawAvgWin / Math.abs(rawAvgLoss)
    : (noRows && hasOv ? (rawAvgWin > 0 ? 99 : 0) : 0);

  const oBE = Math.max(0, oTotal - oWins - oLosses);
  const oPnl = hasOv ? num(ov.total_pnl) : totalPnl;
  const oWinRate = hasOv ? parseWinRate(ov.win_rate) : (total > 0 ? (wins.length / total) * 100 : 0);
  const oAvgPnl = hasOv ? num(ov.avg_pnl) : (total ? totalPnl / total : 0);

  return {
    totalTrades: oTotal,
    wins: oWins,
    losses: oLosses,
    breakeven: oBE,
    netPnl: oPnl,
    avgPnl: oAvgPnl,
    winRate: oWinRate,
    grossProfit: grossProfitDerived,
    grossLossAbs: grossLossAbsDerived,
    profitFactor: pf,
    avgWin: rawAvgWin,
    avgLoss: rawAvgLoss,
    avgWinLossRatio: ratio,
    bestTrade: hasOv ? num(ov.best_trade) : rows.reduce((m, j) => Math.max(m, num(j.pnl)), 0),
    worstTrade: hasOv ? num(ov.worst_trade) : rows.reduce((m, j) => Math.min(m, num(j.pnl)), 0),
    hasData: oTotal > 0 || rows.length > 0,
  };
}

export function buildEquitySeries(journals, rangeDays) {
  const rows = (Array.isArray(journals) ? journals : [])
    .filter((j) => j.entry_time || j.created_at)
    .slice()
    .sort((a, b) => new Date(a.exit_time || a.entry_time || a.created_at) - new Date(b.exit_time || b.entry_time || b.created_at));

  const byDay = new Map();
  for (const j of rows) {
    const d = new Date(j.exit_time || j.entry_time || j.created_at);
    if (Number.isNaN(d.getTime())) continue;
    const key = d.toISOString().slice(0, 10);
    byDay.set(key, (byDay.get(key) || 0) + num(j.pnl));
  }
  const keys = Array.from(byDay.keys()).sort();
  if (!keys.length) return [];

  // limit to range
  const limited = rangeDays && rangeDays !== Infinity ? keys.slice(-rangeDays) : keys;
  let cum = 0;
  // if we sliced, compute starting cum from before slice
  if (limited.length < keys.length) {
    for (const k of keys.slice(0, keys.length - limited.length)) cum += byDay.get(k) || 0;
  }
  return limited.map((key) => {
    const daily = byDay.get(key) || 0;
    cum += daily;
    const d = new Date(key + 'T00:00:00Z');
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    return { date: key, label, daily, cumulative: cum };
  });
}

export function buildCalendarMap(journals) {
  const rows = Array.isArray(journals) ? journals : [];
  const map = {};
  for (const j of rows) {
    const d = new Date(j.exit_time || j.entry_time || j.created_at);
    if (Number.isNaN(d.getTime())) continue;
    const key = d.toISOString().slice(0, 10);
    if (!map[key]) map[key] = { pnl: 0, trades: 0 };
    map[key].pnl += num(j.pnl);
    map[key].trades += 1;
  }
  return map;
}

export function buildRecentTrades(journals, limit = 8) {
  return (Array.isArray(journals) ? journals : [])
    .slice()
    .sort((a, b) => new Date(b.exit_time || b.entry_time || b.created_at) - new Date(a.exit_time || a.entry_time || a.created_at))
    .slice(0, limit)
    .map((j) => {
      const pnl = num(j.pnl);
      const status = pnl > 0 ? 'WIN' : pnl < 0 ? 'LOSS' : 'BE';
      const close = j.exit_time || j.entry_time || j.created_at;
      return {
        id: j.id,
        symbol: j.symbol || '-',
        position: (j.position || 'LONG').toUpperCase(),
        close: close ? new Date(close).toISOString().slice(0, 10) : '-',
        pnl,
        status,
        notes: j.notes || '',
        emotion: j.emotion || '',
      };
    });
}

export function buildRadar(metrics) {
  const m = metrics || {};
  const win = clamp(m.winRate || 0, 0, 100);
  const pf = clamp((m.profitFactor || 0) * 33.33, 0, 100); // 3.0 -> 100
  const awl = clamp((m.avgWinLossRatio || 0) * 40, 0, 100); // 2.5 -> 100
  // consistency: inverse of volatility proxy from win rate distance to 50 and trade count
  const consistency = clamp(50 + (win - 50) * 0.6 + Math.min(m.totalTrades || 0, 100) * 0.15, 0, 100);
  // max drawdown proxy: better when worstTrade not catastrophic relative to net
  const dd = m.netPnl > 0 ? clamp(100 - (Math.abs(Math.min(m.worstTrade || 0, 0)) / Math.max(m.netPnl, 1)) * 100, 0, 100) : clamp(40 + win * 0.2, 0, 100);
  // recovery factor proxy
  const recovery = clamp((m.profitFactor || 0) * 25 + (win * 0.25), 0, 100);
  return [
    { metric: 'Win %', value: Math.round(win), full: 100 },
    { metric: 'Profit Factor', value: Math.round(pf), full: 100 },
    { metric: 'Avg Win/Loss', value: Math.round(awl), full: 100 },
    { metric: 'Consistency', value: Math.round(consistency), full: 100 },
    { metric: 'Max Drawdown', value: Math.round(dd), full: 100 },
    { metric: 'Recovery Factor', value: Math.round(recovery), full: 100 },
  ];
}

export function computeOverallScore(radar) {
  if (!Array.isArray(radar) || !radar.length) return 0;
  const avg = radar.reduce((s, r) => s + num(r.value), 0) / radar.length;
  return Math.round(avg * 10) / 10;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function formatMoney(n, { sign = false, compact = false } = {}) {
  const v = num(n);
  const abs = Math.abs(v);
  const formatted = abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (sign) return `${v > 0 ? '+' : v < 0 ? '-' : ''}$${formatted}`;
  return `${v < 0 ? '-' : ''}$${formatted}`;
}

export function formatCompactMoney(n) {
  const v = num(n);
  const abs = Math.abs(v);
  const sign = v > 0 ? '+' : v < 0 ? '-' : '';
  if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(abs >= 10000 ? 1 : 2)}k`;
  return `${sign}$${abs.toFixed(2)}`;
}

export function monthLabel(year, monthIndex) {
  return new Date(year, monthIndex, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}
// ---- extra helpers for TraderWaves-style board ----

export function buildTradeFrequency(journals, days = 30) {
  const rows = Array.isArray(journals) ? journals : [];
  const byDay = new Map();
  for (const j of rows) {
    const d = dateKey(j.exit_time || j.entry_time || j.created_at);
    if (!d) continue;
    byDay.set(d, (byDay.get(d) || 0) + 1);
  }
  const out = [];
  const now = new Date();
  const n = Number.isFinite(days) && days !== Infinity ? days : 30;
  for (let i = n - 1; i >= 0; i--) {
    const dt = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    const k = dt.toISOString().slice(0, 10);
    out.push({ label: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }), date: k, count: byDay.get(k) || 0 });
  }
  // keep non-empty tail if sparse
  const lastNonZero = out.findLastIndex((x) => x.count > 0);
  return lastNonZero >= 0 ? out.slice(Math.max(0, lastNonZero - (n - 1))) : out.slice(-14);
}

export function computeStreaks(journals) {
  const rows = (Array.isArray(journals) ? journals : [])
    .filter((j) => j && (j.exit_time || j.entry_time))
    .slice()
    .sort((a, b) => new Date(a.exit_time || a.entry_time || 0) - new Date(b.exit_time || b.entry_time || 0));
  let curW = 0, curL = 0, bestW = 0, bestL = 0;
  for (const j of rows) {
    const pnl = num(j.pnl);
    if (pnl > 0) { curW++; curL = 0; if (curW > bestW) bestW = curW; }
    else if (pnl < 0) { curL++; curW = 0; if (curL > bestL) bestL = curL; }
  }
  // day streaks (days with net > 0)
  const byDay = new Map();
  for (const j of rows) {
    const k = dateKey(j.exit_time || j.entry_time || j.created_at);
    if (!k) continue;
    byDay.set(k, (byDay.get(k) || 0) + num(j.pnl));
  }
  const days = Array.from(byDay.keys()).sort();
  let dCurW = 0, dCurL = 0, dBestW = 0, dBestL = 0;
  for (const k of days) {
    const v = byDay.get(k);
    if (v > 0) { dCurW++; dCurL = 0; if (dCurW > dBestW) dBestW = dCurW; }
    else if (v < 0) { dCurL++; dCurW = 0; if (dCurL > dBestL) dBestL = dCurL; }
  }
  const last = rows[rows.length - 1];
  const lastPnl = num(last?.pnl);
  return {
    trade: { current: lastPnl > 0 ? curW : lastPnl < 0 ? -curL : 0, bestWin: bestW, worstLoss: bestL },
    day: { current: dCurW || -dCurL, bestWin: dBestW, worstLoss: dBestL },
  };
}

export function buildSymbolDistribution(journals) {
  const rows = Array.isArray(journals) ? journals : [];
  const map = new Map();
  for (const j of rows) {
    const sym = (j.symbol || 'UNKNOWN').toUpperCase();
    const cur = map.get(sym) || { symbol: sym, trades: 0, pnl: 0 };
    cur.trades += 1;
    cur.pnl += num(j.pnl);
    map.set(sym, cur);
  }
  return Array.from(map.values()).sort((a, b) => b.trades - a.trades).slice(0, 6);
}

export function computeLongShort(journals) {
  const rows = Array.isArray(journals) ? journals : [];
  let longWins = 0, longTotal = 0, shortWins = 0, shortTotal = 0;
  for (const j of rows) {
    const side = (j.position || '').toUpperCase();
    const isLong = side === 'LONG' || side === 'BUY';
    const isShort = side === 'SHORT' || side === 'SELL';
    const win = num(j.pnl) > 0;
    if (isLong) { longTotal++; if (win) longWins++; }
    else if (isShort) { shortTotal++; if (win) shortWins++; }
  }
  return {
    long: { total: longTotal, wins: longWins, winRate: longTotal ? (longWins / longTotal) * 100 : 0 },
    short: { total: shortTotal, wins: shortWins, winRate: shortTotal ? (shortWins / shortTotal) * 100 : 0 },
  };
}

export function buildDrawdownSeries(journals, days = 90) {
  const eq = buildEquitySeries(journals, days);
  let peak = -Infinity;
  return eq.map((p) => {
    if (p.cumulative > peak) peak = p.cumulative;
    const dd = peak > 0 ? ((p.cumulative - peak) / peak) * 100 : (p.cumulative - peak);
    return { ...p, drawdown: Math.min(0, p.cumulative - peak), drawdownPct: Math.min(0, dd) };
  });
}

export function buildSessionPerformance(journals) {
  // simple UTC session buckets: Asia 00-08, London 08-16, New York 13-21 (overlap counted by entry hour)
  const buckets = {
    Asia: { name: 'Asia', pnl: 0, trades: 0, wins: 0 },
    London: { name: 'London', pnl: 0, trades: 0, wins: 0 },
    'New York': { name: 'New York', pnl: 0, trades: 0, wins: 0 },
  };
  for (const j of (Array.isArray(journals) ? journals : [])) {
    const t = new Date(j.entry_time || j.exit_time || j.created_at);
    if (Number.isNaN(t.getTime())) continue;
    const h = t.getUTCHours();
    const pnl = num(j.pnl);
    const hit = [];
    if (h >= 0 && h < 8) hit.push('Asia');
    if (h >= 7 && h < 16) hit.push('London');
    if (h >= 12 && h < 21) hit.push('New York');
    (hit.length ? hit : ['Asia']).forEach((k) => { buckets[k].pnl += pnl; buckets[k].trades += 1; if (pnl > 0) buckets[k].wins += 1; });
  }
  return Object.values(buckets);
}

export function buildHourlyHeatmap(journals) {
  // 7 days x 24 hours -> aggregate P&L
  const grid = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => 0));
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (const j of (Array.isArray(journals) ? journals : [])) {
    const t = new Date(j.entry_time || j.exit_time || j.created_at);
    if (Number.isNaN(t.getTime())) continue;
    grid[t.getUTCDay()][t.getUTCHours()] += num(j.pnl);
  }
  return { dayNames, grid };
}

export function buildRMultipleDistribution(journals) {
  const rows = Array.isArray(journals) ? journals : [];
  const losses = rows.map((j) => num(j.pnl)).filter((v) => v < 0);
  const avgLoss = losses.length ? Math.abs(losses.reduce((a, b) => a + b, 0) / losses.length) : 0;
  const risk = avgLoss || 1;
  const buckets = [
    { label: '< -2R', min: -Infinity, max: -2, count: 0 },
    { label: '-2R..-1R', min: -2, max: -1, count: 0 },
    { label: '-1R..0', min: -1, max: 0, count: 0 },
    { label: '0..1R', min: 0, max: 1, count: 0 },
    { label: '1R..2R', min: 1, max: 2, count: 0 },
    { label: '2R..3R', min: 2, max: 3, count: 0 },
    { label: '> 3R', min: 3, max: Infinity, count: 0 },
  ];
  for (const j of rows) {
    const r = num(j.pnl) / risk;
    const b = buckets.find((x) => r >= x.min && r < x.max) || buckets[buckets.length - 1];
    b.count += 1;
  }
  return buckets;
}

export const DEMO_FREQUENCY = [
  { label: 'Dec 1', count: 3 }, { label: 'Dec 2', count: 5 }, { label: 'Dec 3', count: 2 },
  { label: 'Dec 4', count: 6 }, { label: 'Dec 5', count: 4 }, { label: 'Dec 6', count: 8 },
  { label: 'Dec 7', count: 3 }, { label: 'Dec 8', count: 7 }, { label: 'Dec 9', count: 5 },
  { label: 'Dec 10', count: 4 }, { label: 'Dec 11', count: 6 }, { label: 'Dec 12', count: 9 },
  { label: 'Dec 13', count: 5 }, { label: 'Dec 14', count: 7 },
];

export const DEMO_SYMBOLS = [
  { symbol: 'EURUSD', trades: 220, pnl: 5200 },
  { symbol: 'GBPUSD', trades: 140, pnl: 3100 },
  { symbol: 'USDJPY', trades: 90, pnl: 1800 },
  { symbol: 'XAUUSD', trades: 50, pnl: 5400.59 },
];

export const DEMO_LONGSHORT = { long: { total: 280, wins: 182, winRate: 65 }, short: { total: 220, wins: 128, winRate: 58.2 } };

export function computeDrawdownStats(journals) {
  const rows = (Array.isArray(journals) ? journals : [])
    .filter((j) => j && (j.exit_time || j.entry_time))
    .slice()
    .sort((a, b) => new Date(a.exit_time || a.entry_time || a.created_at || 0) - new Date(b.exit_time || b.entry_time || b.created_at || 0));
  let cum = 0;
  let peak = 0;
  let maxDD = 0;
  let maxDDPct = 0;
  for (const j of rows) {
    cum += num(j.pnl);
    if (cum > peak) peak = cum;
    const dd = peak - cum;
    if (dd > maxDD) maxDD = dd;
    const pct = peak > 0 ? (dd / peak) * 100 : 0;
    if (pct > maxDDPct) maxDDPct = pct;
  }
  const currentDD = Math.max(0, peak - cum);
  const currentDDPct = peak > 0 ? (currentDD / peak) * 100 : 0;
  return { maxDrawdown: maxDD, maxDrawdownPct: maxDDPct, currentDrawdown: currentDD, currentDrawdownPct: currentDDPct, equityEnd: cum, equityPeak: peak };
}

export function computeExecutionStats(journals) {
  const rows = Array.isArray(journals) ? journals : [];
  let holdMs = 0; let holdN = 0; let volume = 0; let commission = 0; let swap = 0;
  for (const j of rows) {
    const a = new Date(j.entry_time || 0).getTime();
    const b = new Date(j.exit_time || 0).getTime();
    if (Number.isFinite(a) && Number.isFinite(b) && b > a) { holdMs += (b - a); holdN++; }
    volume += num(j.lot_size ?? j.volume ?? j.lots);
    commission += num(j.commission);
    swap += num(j.swap);
  }
  const avgMs = holdN ? holdMs / holdN : 0;
  const totalMin = Math.round(avgMs / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  const avgHold = holdN ? (h > 0 ? `${h}h ${m}m` : `${m}m`) : '—';
  return { avgHold, volume, commission, swap };
}

export function buildAccountsFromJournals(journals) {
  const map = new Map();
  (Array.isArray(journals) ? journals : []).forEach((j) => {
    const id = j.account_id ?? j.accountId;
    if (id == null) return;
    const key = String(id);
    if (!map.has(key)) map.set(key, { id: key, account_id: id, name: j.account_name ?? j.accountName ?? `Akun ${key}` });
  });
  return Array.from(map.values());
}

// Coarse 6-hour session buckets evaluated in UTC so classification does not depend on the
// viewer's timezone. Previously used getHours(), which was local (e.g. "New York" for 11:00Z on UTC+7).
export function sessionFor(dt) {
  const h = new Date(dt).getUTCHours();
  if (h >= 6 && h < 12) return 'Asia';
  if (h >= 12 && h < 18) return 'London';
  if (h >= 18 && h < 24) return 'New York';
  return 'Tokyo';
}

export function filterJournals(journals, { days = Infinity, accountId = 'all', session = '', filters = {} } = {}) {
  const src = Array.isArray(journals) ? journals : [];
  const cutoff = days === Infinity ? null : Date.now() - days * 86400000;
  const sideFilter = String(filters.side || 'all').toLowerCase();
  const symFilter = String(filters.symbol || '').toUpperCase();
  return src.filter((j) => {
    const jid = j.account_id ?? j.accountId ?? j.account?.id;
    if (accountId !== 'all') {
      // Rows without an account can never belong to a specific account.
      if (jid == null || String(jid) !== String(accountId)) return false;
    }
    const t = new Date(j.exit_time || j.entry_time || j.created_at).getTime();
    if (cutoff !== null && (Number.isNaN(t) || t < cutoff)) return false;
    if (session && session !== 'Semua Sesi') {
      if (sessionFor(j.exit_time || j.entry_time || j.created_at) !== session) return false;
    }
    const side = String(j.position || '').toUpperCase();
    if (sideFilter === 'long' && side !== 'LONG' && side !== 'BUY') return false;
    if (sideFilter === 'short' && side !== 'SHORT' && side !== 'SELL') return false;
    if (symFilter && symFilter !== 'ALL' && String(j.symbol || '').toUpperCase() !== symFilter) return false;
    return true;
  });
}

export function selectDashboard(journals, opts = {}) {
  const { days = Infinity, accountId = 'all', session = '', filters = {}, overviewSummary } = opts;
  const filtered = filterJournals(journals, { days, accountId, session, filters });
  const dd = computeDrawdownStats(filtered);
  const exec = computeExecutionStats(filtered);
  const metrics = computeMetrics(filtered, overviewSummary);
  return { filtered, metrics: { ...metrics, ...dd, ...exec } };
}
