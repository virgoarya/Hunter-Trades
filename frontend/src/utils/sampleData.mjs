// Data pasar sintetis deterministik (seedable) + resampling timeframe + util CSV.
// Tujuan: menjalankan chart/backtest tanpa feed harga nyata.

// PRNG xorshift32 — hasil selalu sama untuk seed yang sama.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Generate OHLC meniru rute harga dengan volatility & drift acak (seeded).
export function generateCandles({ seed = 42, count = 500, startPrice = 100, volatility = 0.012, drift = 0.0001, stepMs = 3600 * 1000 } = {}) {
  const rnd = mulberry32(seed);
  const out = [];
  let price = startPrice;
  let time = Date.UTC(2026, 0, 1, 0, 0, 0);
  for (let i = 0; i < count; i++) {
    const ret = drift + (rnd() - 0.5) * 2 * volatility;
    const open = price;
    const close = Math.max(0.0001, open * (1 + ret));
    const high = Math.max(open, close) * (1 + rnd() * volatility * 0.6);
    const low = Math.min(open, close) * (1 - rnd() * volatility * 0.6);
    out.push({ time, open, high, low, close });
    price = close;
    time += stepMs;
  }
  return out;
}

// Sum SMA dari timestamp ms.
const TFMINUTES = {
  '1m': 1, '5m': 5, '15m': 15, '30m': 30,
  '1H': 60, '4H': 240, '1D': 1440, '1W': 10080
};

// Resample OHLC ke timeframe lain (menit).
export function resample(candles, timeframe = '1H') {
  const minutes = TFMINUTES[timeframe];
  if (!minutes) return candles;
  if (candles.length === 0) return [];

  const buckets = new Map();
  for (const c of candles) {
    const key = Math.floor(c.time / (minutes * 60000)) * (minutes * 60000);
    const b = buckets.get(key);
    if (!b) {
      buckets.set(key, { time: key, open: c.open, high: c.high, low: c.low, close: c.close });
    } else {
      b.high = Math.max(b.high, c.high);
      b.low = Math.min(b.low, c.low);
      b.close = c.close;
      b.open = c.open;
    }
  }
  return [...buckets.values()].sort((a, b) => a.time - b.time);
}

// Konversi ke format lightweight-charts (time wajib string/UTC).
export function toChartSeries(candles) {
  return candles.map((c) => ({
    time: Math.floor(new Date(c.time ?? c.date ?? c.timestamp ?? 0).getTime() / 1000),
    open: c.open, high: c.high, low: c.low, close: c.close
  }));
}


// Parse CSV sinkron: header wajib mengandung open/high/low/close; date/wtime opsional.
export function parseCsvOhlc(text) {
  if (typeof text !== 'string' || !text.trim()) return { error: 'CSV kosong' };
  const lines = text.trim().split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) return { error: 'Minimal butuh header + 1 baris data' };

  const split = (line) => line.split(',').map((s) => s.trim().replace(/^["']|["']$/g, ''));
  const headers = split(lines[0]).map((h) => h.toLowerCase());
  const find = (...names) => {
    for (const n of names) {
      const i = headers.indexOf(n);
      if (i >= 0) return i;
    }
    return -1;
  };

  const idxTime = find('time', 'date', 'timestamp');
  const idxOpen = find('open');
  const idxHigh = find('high');
  const idxLow = find('low');
  const idxClose = find('close');
  if ([idxOpen, idxHigh, idxLow, idxClose].some((i) => i < 0)) {
    return { error: 'Header harus memuat open, high, low, close (time/date opsional)' };
  }

  const candles = [];
  for (let i = 1; i < lines.length; i++) {
    const r = split(lines[i]);
    const o = Number(r[idxOpen]);
    const h = Number(r[idxHigh]);
    const l = Number(r[idxLow]);
    const c = Number(r[idxClose]);
    if (![o, h, l, c].every(Number.isFinite) || !(h >= l) || !(o > 0) || !(c > 0)) continue;
    let t = null;
    if (idxTime >= 0) {
      const raw = r[idxTime];
      if (raw) {
        const asNum = Number(raw);
        if (Number.isFinite(asNum)) {
          t = Math.abs(asNum) > 1e12 ? Math.floor(asNum / 1000) : Math.floor(asNum);
        } else {
          const parsed = Date.parse(raw);
          if (!Number.isNaN(parsed)) t = Math.floor(parsed / 1000);
        }
      }
    }
    candles.push({ time: t, open: o, high: h, low: l, close: c });
  }
  if (candles.length < 2) return { error: 'Data candle tidak cukup' };
  // Beri time jika CSV tanpa kolom waktu (index berbasis detik).
  if (candles.some((c) => c.time === null)) {
    let t = Math.floor(Date.now() / 1000) - candles.length * 3600;
    candles.forEach((c) => { if (c.time === null) c.time = t++; });
  }
  return { candles };
}

// Ukuran pasar riil (untuk label watchlist & leverage default).
export const SYMBOLS = [
  { symbol: 'BTCUSD', tf: '1H', price: 67450, volatility: 0.028, drift: 0.00004 },
  { symbol: 'EURUSD', tf: '1H', price: 1.0842, volatility: 0.0045, drift: 0.00001 },
  { symbol: 'XAUUSD', tf: '1H', price: 2640, volatility: 0.016, drift: 0.00003 },
  { symbol: 'NQ100', tf: '1H', price: 20750, volatility: 0.021, drift: 0.00005 },
  { symbol: 'US30', tf: '1H', price: 44120, volatility: 0.019, drift: 0.00002 },
  { symbol: 'ETHUSD', tf: '1H', price: 3120, volatility: 0.032, drift: 0.00003 }
];

export function generateForSymbol(sym, { count = 500 } = {}) {
  return generateCandles({
    seed: [...sym.symbol].reduce((a, ch) => a + ch.charCodeAt(0), 7),
    count,
    startPrice: sym.price,
    volatility: sym.volatility,
    drift: sym.drift,
    stepMs: 3600 * 1000
  });
}
