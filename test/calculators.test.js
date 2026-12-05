const test = require('node:test');
const assert = require('node:assert/strict');

let calc;

test.before(async () => {
  calc = await import('../frontend/src/utils/calculators.mjs');
});

test('positionSize: risk 100, stop 10% → 10 units at entry 100', () => {
  const sz = calc.positionSize({ riskAmount: 100, entry: 100, stopLoss: 90 });
  assert.ok(Math.abs(sz.units - 10) < 0.001, `Expected ~10, got ${sz.units}`);
});

test('positionSize: zero risk returns 0 units', () => {
  const sz = calc.positionSize({ riskAmount: 0, entry: 100, stopLoss: 90 });
  assert.equal(sz.units, 0);
});

test('positionSize: zero stop distance returns 0 units', () => {
  const sz = calc.positionSize({ riskAmount: 100, entry: 100, stopLoss: 100 });
  assert.equal(sz.units, 0);
});

test('riskReward: LONG 100→120 / 90 = 2:1 ratio', () => {
  const rr = calc.riskReward({ entry: 100, stopLoss: 90, target: 120 });
  assert.equal(rr.ratio, 2);
});

test('riskReward: SHORT 100→80 / 110 = 2:1 ratio', () => {
  const rr = calc.riskReward({ entry: 100, stopLoss: 110, target: 80 });
  assert.equal(rr.ratio, 2);
});

test('pipValue: 1 lot EURUSD = $10/pip', () => {
  const pv = calc.pipValue({ pipSize: 0.0001, lots: 1 });
  assert.ok(Math.abs(pv.value - 10) < 0.001);
});

test('drawdownRecovery: 50% peak → trough', () => {
  const dd = calc.drawdownRecovery({ peak: 100, trough: 50 });
  assert.equal(dd.recoveryPercent, 100);
});

test('kelly: winRate 60%, winLossRatio 2 → fraction 0.4', () => {
  const k = calc.kelly({ winRate: 0.6, winLossRatio: 2 });
  assert.ok(Math.abs(k.fraction - 0.4) < 0.01, `Expected ~0.4, got ${k.fraction}`);
});

test('breakEvenWinRate: winLossRatio 2 → rate 33.33%', () => {
  const be = calc.breakEvenWinRate({ winLossRatio: 2 });
  assert.ok(Math.abs(be.rate - 0.3333) < 0.001, `Expected ~0.3333, got ${be.rate}`);
});

test('expectancy: winRate 60%, winLossRatio 2, riskPerTrade 100 → positive', () => {
  const exp = calc.expectancy({ winRate: 0.6, winLossRatio: 2, riskPerTrade: 100 });
  assert.ok(exp.expectancy > 0);
});