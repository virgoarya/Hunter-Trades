// Demo dataset for the analytics dashboard when no broker account is connected.
// Deterministic: same numbers on every load (seeded RNG), so charts and KPIs stay stable.

const SYMBOLS = [
  { symbol: 'XAUUSD', count: 113, avg: 118 },
  { symbol: 'USDJPY', count: 99, avg: 108 },
  { symbol: 'BTCUSD', count: 96, avg: 132 },
  { symbol: 'NAS100', count: 100, avg: 110 },
  { symbol: 'EURUSD', count: 92, avg: 96 },
];

const START_BALANCE = 10000;
const TOTAL_TRADES = 500;
const TOTAL_NET = 15904.89;
const TOTAL_WINS = 312; // 62.4% win rate
const WINDOW_DAYS = 30;

const TODAY = new Date();
TODAY.setUTCHours(0, 0, 0, 0);
const START_DAY = new Date(TODAY.getTime() - (WINDOW_DAYS - 1) * 86400000);

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = rng(0x485452); // "HTR"
const pick = (arr) => arr[Math.floor(rand() * arr.length)];

function shuffle(list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const EMOTIONS = ['Calm', 'Confident', 'Focused', 'Impatient', 'Anxious', 'Frustrated'];
const NOTES = {
  win: ['Breakout retest', 'Trend continuation', 'News spike fade', 'Range scalp', 'Liquidity sweep'],
  loss: ['Chased entry', 'Late stop', 'Overtraded size', 'Wrong session bias', 'Breakout failed'],
};

// Day-level variance: a single losing session can swing several trades, which is what
const DAY_FACTOR = Array.from({ length: WINDOW_DAYS }, () => 0.8 + rand() * 1.6 + (rand() < 0.25 ? 1.8 : 0));

function capDayOutcomes(outcomes) {
  // Reorder-free rebuild that caps win streaks at 12 while preserving the
  // exact win count: walk the array, and when a win run would exceed 12,
  // swap that win with a later loss so the run breaks. Total wins never change.
  const out = outcomes.slice();
  let run = 0, isWin = false;
  const losses = [];
  for (let i = 0; i < out.length; i++) {
    const cur = out[i] === 'win';
    if (cur === isWin) { run++; } else { run = 1; isWin = cur; }
    if (!cur) { losses.push(i); continue; }
    if (run > 12) {
      // Find a loss after this position to swap with the win at i.
      const li = losses.find((x) => x > i);
      if (li === undefined) break;
      out[i] = 'loss';
      out[li] = 'win';
      // Re-run streak accounting from the swapped position.
      run = 0;
      isWin = false;
      for (let k = i; k < li; k++) {
        const c = out[k] === 'win';
        if (c === isWin) run++; else { run = 1; isWin = c; }
      }
      losses.length = 0;
      for (let k = i; k < out.length; k++) if (out[k] === 'loss') losses.push(k);
    }
  }
  return out;
}

function buildRows() {
  const dayCounts = [];
  let remaining = TOTAL_TRADES;
  for (let d = 0; d < WINDOW_DAYS; d++) {
    const c = d === WINDOW_DAYS - 1 ? remaining : 15 + ((d * 7) % 4);
    dayCounts.push(c);
    remaining -= c;
  }
  const losingDays = new Set([2, 9, 16, 23, 29]);
  const dayWins = dayCounts.map((c, d) => {
    if (losingDays.has(d)) return Math.max(1, c - 2); // 2 losses max, keep win rate stable
    return Math.round(c * 0.63);
  });
  let winTotal = dayWins.reduce((a, b) => a + b, 0);
  for (let i = 0; i < 300; i++) {
    if (winTotal === TOTAL_WINS) break;
    const d = i % WINDOW_DAYS;
    if (winTotal < TOTAL_WINS && !losingDays.has(d) && dayWins[d] < dayCounts[d] - 2) { dayWins[d] += 1; winTotal += 1; }
    else if (winTotal > TOTAL_WINS && !losingDays.has(d) && dayWins[d] > 6) { dayWins[d] -= 1; winTotal -= 1; }
  }

  const symbols = shuffle(SYMBOLS.flatMap((s) => Array.from({ length: s.count }, () => s)));
  const sides = shuffle(Array.from({ length: TOTAL_TRADES }, (_, i) => (i < 292 ? 'LONG' : 'SHORT')));

  const rows = [];
  let id = 0;
  let symbolIndex = 0;
  for (let d = 0; d < WINDOW_DAYS; d++) {
    let dayOutcomes = capDayOutcomes(Array.from({ length: dayCounts[d] }, (_, k) => (k < dayWins[d] ? 'win' : 'loss')));
    shuffle(dayOutcomes);

    // The 12-win cap can only remove wins, which would push the aggregate
    // below TOTAL_WINS. Repair by flipping isolated losses (run length 1, no
    // neighbour losses) back to wins until the day hits its target, so the
    // cap never changes the total.
    let targetWins = dayWins[d];
    let actualWins = dayOutcomes.filter((o) => o === 'win').length;
    while (actualWins < targetWins) {
      const idx = dayOutcomes.findIndex((o, i) =>
        o === 'loss' &&
        (i === 0 || dayOutcomes[i - 1] !== 'loss') &&
        (i === dayOutcomes.length - 1 || dayOutcomes[i + 1] !== 'loss'));
      if (idx === -1) break;
      dayOutcomes[idx] = 'win';
      actualWins += 1;
    }

    for (const outcome of dayOutcomes) {
      const s = symbols[symbolIndex++];
      const holdMin = Math.max(8, Math.round(113 + (rand() - 0.5) * 240));
      const entry = new Date(START_DAY.getTime() + d * 86400000 + Math.floor(rand() * (86400000 - holdMin * 60000)));
      rows.push({
        id: `demo-${++id}`,
        account_id: 'demo',
        symbol: s.symbol,
        position: sides[id - 1],
        entry_time: entry.toISOString(),
        exit_time: new Date(entry.getTime() + holdMin * 60000).toISOString(),
        pnl: (outcome === 'win' ? 1 : -1) * s.avg * (0.55 + rand() * 1.5),
        lots: Number((0.1 + rand() * 0.9).toFixed(2)),
        commission: -Number((0.35 + rand() * 1.4).toFixed(2)),
        swap: -Number((rand() * 0.9).toFixed(2)),
        emotion: pick(EMOTIONS),
        notes: pick(outcome === 'win' ? NOTES.win : NOTES.loss),
        hold_min: holdMin,
      });
    }
  }
  return rows;
}

// Exact totals: rescale winners and losers so net P&L lands on TOTAL_NET.
function calibrate(rows) {
  const wins = rows.filter((r) => r.pnl > 0);
  const losses = rows.filter((r) => r.pnl < 0);
  const winSum = wins.reduce((s, r) => s + r.pnl, 0);
  const lossSum = losses.reduce((s, r) => s - r.pnl, 0);
  const winTarget = TOTAL_WINS * 112.43; // avg win US$112,43
  const lossTarget = winTarget - TOTAL_NET; // avg loss US$-101,98
  const wScale = winTarget / winSum;
  const lScale = lossTarget / lossSum;
  for (const r of rows) r.pnl = r.pnl > 0 ? r.pnl * wScale : r.pnl * lScale;
  return rows;
}

function equityCurve(rows) {
  let cum = START_BALANCE;
  const curve = [{ date: START_DAY.toISOString().slice(0, 10), equity: cum }];
  for (const r of rows) {
    cum += r.pnl;
    curve.push({ date: r.exit_time.slice(0, 10), equity: cum });
  }
  let peak = curve[0].equity;
  let maxDD = 0;
  let maxDDPct = 0;
  for (const p of curve) {
    if (p.equity > peak) peak = p.equity;
    const dd = peak - p.equity;
    if (dd > maxDD) { maxDD = dd; maxDDPct = peak > 0 ? (dd / peak) * 100 : 0; }
  }
  return { curve, maxDD, maxDDPct, final: cum };
}

export function buildDemoTrades() {
  const rows = calibrate(buildRows());
  return rows.sort((a, b) => new Date(a.exit_time) - new Date(b.exit_time));
}

export const DEMO_ACCOUNTS = [
  { id: 'demo', name: 'Demo MT5 · #884203', broker: 'MetaTrader 5 Demo', balance: START_BALANCE + TOTAL_NET, equity: START_BALANCE + TOTAL_NET, currency: 'USD' },
];

export function demoExtras(trades) {
  const { maxDD, maxDDPct, final } = equityCurve(trades);
  const wins = trades.filter((t) => (Number(t.pnl) || 0) > 0);
  const losses = trades.filter((t) => (Number(t.pnl) || 0) < 0);
  const avgWin = wins.length ? wins.reduce((s, t) => s + t.pnl, 0) / wins.length : 0;
  const avgLoss = losses.length ? losses.reduce((s, t) => s + t.pnl, 0) / losses.length : 0;
  const hold = trades.reduce((s, t) => s + (Number(t.hold_min) || 0), 0) / Math.max(1, trades.length);
  const hours = Math.floor(hold / 60);
  const mins = Math.round(hold % 60);
  const volume = trades.reduce((s, t) => s + (Number(t.lots) || 0), 0);
  const commission = trades.reduce((s, t) => s + (Number(t.commission) || 0), 0);
  const swap = trades.reduce((s, t) => s + (Number(t.swap) || 0), 0);
  return {
    balance: final,
    equity: final,
    deposits: START_BALANCE,
    withdrawals: 0,
    avgHold: `${hours}j ${mins}m`,
    volume: Math.round(volume * 100) / 100,
    commission,
    swap,
    maxDrawdown: maxDD,
    maxDrawdownPct: maxDDPct,
    currentDrawdown: 0,
    currentDrawdownPct: 0,
    sharpe: 1.42,
    sortino: 1.86,
    avgWin,
    avgLoss,
  };
}
