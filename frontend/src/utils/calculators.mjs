// Alat bantu hitung murni (tanpa dependency) — dipakai page & test.

export function positionSize({ riskAmount, entry, stopLoss }) {
  if (!(riskAmount > 0) || !(entry > 0) || !(stopLoss < entry)) {
    return { units: 0, error: 'Risk > 0, entry > 0, dan stopLoss < entry (long)' };
  }
  const stopDistance = entry - stopLoss;
  const units = riskAmount / stopDistance;
  return { units, stopDistance, positionValue: units * entry };
}

export function riskReward({ entry, stopLoss, target }) {
  const risk = Math.abs(entry - stopLoss);
  const reward = Math.abs(target - entry);
  if (risk <= 0) return { risk: 0, reward: reward, ratio: 0 };
  return { risk, reward, ratio: reward / risk };
}

export function pipValue({ pipSize, lots, contractSize = 100000 }) {
  if (!(pipSize > 0) || !(lots >= 0)) return { value: 0, error: 'pipSize > 0, lots >= 0' };
  return { value: pipSize * lots * contractSize };
}

export function riskOfRuin({ winRate, winLossRatio, trades, riskPerTrade }) {
  // Approximasi: probabilitas kehilangan modal besar dalam sekuens trading
  // dengan strategi flat-risk (Brownian bridge-ish). Bukan akurat eksak.
  // Guard: return 0 if winRate * winLossRatio >= 1 (mathematical edge >= 100%)
  if (!Number.isFinite(winRate) || !(winRate > 0) || winRate >= 1) return { prob: 0 };
  const r = winLossRatio;
  const p = winRate * r; // "edge" sederhana: win*RR
  // Guard: prevent invalid probability when edge >= 1
  if (p >= 1) return { prob: 0, p };
  // Rumus hazard: P(kalangan) = (1 - p)^n  (pendekatan konservatif)
  const prob = Math.pow(1 - p, trades);
  return { prob, p };
}

export function drawdownRecovery({ peak, trough }) {
  if (!(peak > 0) || !(trough < peak)) return { recoveryPercent: 0, gainNeeded: 0 };
  const loss = peak - trough;
  return { loss, recoveryPercent: (loss / trough) * 100 };
}

export function kelly({ winRate, winLossRatio }) {
  if (!Number.isFinite(winRate) || !(winRate > 0) || winRate >= 1 || !(winLossRatio > 0)) {
    return { fraction: 0, error: 'Input tidak valid' };
  }
  const f = winRate - (1 - winRate) / winLossRatio;
  return { fraction: Math.max(0, Math.min(1, f)), raw: f };
}

export function breakEvenWinRate({ winLossRatio }) {
  if (!(winLossRatio > 0)) return { rate: 0 };
  return { rate: 1 / (1 + winLossRatio) };
}

export function expectancy({ winRate, winLossRatio, riskPerTrade }) {
  if (!Number.isFinite(winRate) || !(winRate > 0) || winRate >= 1 || !(winLossRatio > 0)) {
    return { expectancy: 0 };
  }
  const win = riskPerTrade * winLossRatio;
  const loss = riskPerTrade;
  const expect = winRate * win - (1 - winRate) * loss;
  return { expectancy: expect, inR: winRate * winLossRatio - (1 - winRate) };
}

export function liquidationPrice({ entry, leverage, isLong = true, maintenanceMargin = 0.004 }) {
  if (!(leverage > 0) || !(entry > 0)) return { price: 0 };
  // Perkiraan harga margin call: equity menyentuh maintenance margin.
  // Long: entry*(1 - 1/leverage) + ...; Short: entry*(1 + 1/leverage) - ...
  const liq = isLong
    ? entry * (1 - 1 / leverage)
    : entry * (1 + 1 / leverage);
  return { price: liq, maintenanceMargin };
}

export function atrPositionSize({ riskAmount, atr, multiplier = 1 }) {
  if (!(riskAmount > 0) || !(atr > 0)) return { units: 0, error: 'risk > 0 dan atr > 0' };
  const stopDistance = atr * multiplier;
  const units = riskAmount / stopDistance;
  return { units, stopDistance };
}

export function portfolioRisk({ positions }) {
  // positions: [{ riskAmount }]
  if (!Array.isArray(positions)) return { totalRisk: 0 };
  const totalRisk = positions.reduce((sum, p) => sum + (Number(p.riskAmount) || 0), 0);
  return { totalRisk };
}

export function pivotPoints({ high, low, close }) {
  if (![high, low, close].every(Number.isFinite) || high < low) {
    return { error: 'high >= low diperlukan' };
  }
  const p = (high + low + close) / 3;
  return {
    pivot: p,
    r1: 2 * p - low,
    r2: p + (high - low),
    r3: high + 2 * (p - low),
    s1: 2 * p - high,
    s2: p - (high - low),
    s3: low - 2 * (high - p)
  };
}

export function fibonacciRetracement({ high, low }) {
  if (![high, low].every(Number.isFinite) || high < low) return { error: 'high >= low diperlukan' };
  const range = high - low;
  const levels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
  const values = levels.map((t) => ({ level: t, price: high - range * t }));
  return { high, low, levels: values };
}
