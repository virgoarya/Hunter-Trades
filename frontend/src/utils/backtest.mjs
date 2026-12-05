// Backtester mini: parse CSV OHLC & replay sederhana (SMA cross + stop/target opsional).

export function parseCsv(text) {
  if (typeof text !== 'string') return { error: 'CSV kosong' };
  const lines = text.trim().split(/\r?\n/).filter((l) => l.trim() !== '');
  if (lines.length < 2) return { error: 'Minimal butuh header + 1 baris data' };

  const rows = lines.map((line) => line.split(',').map((c) => c.trim()));
  const headers = rows[0].map((h) => h.toLowerCase());
  const find = (name) => headers.indexOf(name);

  const idxDate = find('date');
  const idxOpen = find('open');
  const idxHigh = find('high');
  const idxLow = find('low');
  const idxClose = find('close');

  if (idxOpen === -1 || idxHigh === -1 || idxLow === -1 || idxClose === -1) {
    return { error: 'Header harus memuat open, high, low, close (opsional date)' };
  }

  const candles = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const o = Number(r[idxOpen]);
    const h = Number(r[idxHigh]);
    const l = Number(r[idxLow]);
    const c = Number(r[idxClose]);
    if (![o, h, l, c].every(Number.isFinite)) continue;
    candles.push({ date: idxDate >= 0 ? r[idxDate] : null, open: o, high: h, low: l, close: c });
  }
  if (candles.length < 2) return { error: 'Data candle tidak cukup' };
  return { candles };
}

export function backtest(candles, { fast = 3, slow = 5, spread = 0, slippage = 0, commission = 0 } = {}) {
  if (candles.length < slow) return { error: 'Jumlah candle kurang dari slow SMA' };

  let cash = 0;
  let position = null; // { entryPrice, qty, entryIndex }
  const trades = [];
  const equity = [];
  let wins = 0;
  let losses = 0;

  const closes = candles.map((c) => c.close);
  const smaAt = (n, end) => {
    let sum = 0;
    for (let k = end - n + 1; k <= end; k++) sum += closes[k];
    return sum / n;
  };

  for (let i = 1; i < candles.length; i++) {
    const cur = candles[i];
    const haveF = i >= fast - 1;
    const haveS = i >= slow - 1;
    const prevHaveS = i - 1 >= slow - 1;

    if (!haveF || !haveS) {
      equity.push(cash);
      continue;
    }

    const smaF = smaAt(fast, i);
    const smaS = smaAt(slow, i);

    if (!position && prevHaveS) {
      const prevS = smaAt(slow, i - 1);
      const prevF = i - 1 >= fast - 1 ? smaAt(fast, i - 1) : null;
      if (prevF != null && prevF <= prevS && smaF > smaS) {
        const fill = cur.open + spread / 2 + slippage;
        position = { entryPrice: fill, qty: 1, entryIndex: i };
      }
    }

    if (position) {
      const stopPrice = position.entryPrice * 0.98;
      const targetPrice = position.entryPrice * 1.02;
      let exitPrice = null;
      if (cur.low <= stopPrice) exitPrice = stopPrice - slippage;
      else if (cur.high >= targetPrice) exitPrice = targetPrice - slippage;
      else if (smaF < smaS) exitPrice = cur.close - slippage;

      if (exitPrice !== null) {
        const gross = exitPrice - position.entryPrice;
        const net = gross - commission;
        cash += net;
        if (net > 0) wins++;
        else losses++;
        trades.push({
          entry: position.entryIndex,
          exit: i,
          entryPrice: position.entryPrice,
          exitPrice,
          net
        });
        position = null;
      }
    }

    equity.push(cash);
  }

  const netPnl = trades.reduce((s, t) => s + t.net, 0);
  return {
    trades,
    wins,
    losses,
    netPnl,
    finalEquity: cash,
    equityCurve: equity,
    tradeCount: trades.length
  };
}
