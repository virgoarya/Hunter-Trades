const test = require('node:test');
const assert = require('node:assert/strict');

let dash;

test.before(async () => {
  dash = await import('../frontend/src/dashboard/data.js');
});

test('sessionFor: buckets are computed in UTC, not local time', () => {
  // 07:00Z is 14:00 local on the UTC+7 dev box: a getHours() implementation says "London".
  assert.equal(dash.sessionFor('2026-01-01T07:00:00Z'), 'Asia');
  // 00:00Z is 07:00 local on the UTC+7 dev box: a getHours() implementation says "Asia".
  assert.equal(dash.sessionFor('2026-01-01T00:00:00Z'), 'Tokyo');
});

test('sessionFor: boundaries are 06:00Z Asia, 12:00Z London, 18:00Z New York', () => {
  assert.equal(dash.sessionFor('2026-01-01T05:59:59Z'), 'Tokyo');
  assert.equal(dash.sessionFor('2026-01-01T06:00:00Z'), 'Asia');
  assert.equal(dash.sessionFor('2026-01-01T11:59:59Z'), 'Asia');
  assert.equal(dash.sessionFor('2026-01-01T12:00:00Z'), 'London');
  assert.equal(dash.sessionFor('2026-01-01T17:59:59Z'), 'London');
  assert.equal(dash.sessionFor('2026-01-01T18:00:00Z'), 'New York');
  assert.equal(dash.sessionFor('2026-01-01T23:59:59Z'), 'New York');
  assert.equal(dash.sessionFor('2026-01-02T00:00:00Z'), 'Tokyo');
});

test('sessionFor: every UTC hour maps to exactly one of the four buckets', () => {
  const seen = new Set();
  for (let h = 0; h < 24; h += 1) {
    seen.add(dash.sessionFor(`2026-01-01T${String(h).padStart(2, '0')}:00:00Z`));
  }
  assert.deepEqual([...seen].sort(), ['Asia', 'London', 'New York', 'Tokyo']);
});

const row = (exitTime, pnl) => ({ account_id: 'a', exit_time: exitTime, position: 'LONG', pnl, symbol: 'EURUSD' });

test('filterJournals: session filter buckets by exit_time in UTC', () => {
  const journals = [
    row('2026-01-01T07:00:00Z', 10), // 06-12Z Asia
    row('2026-01-01T13:00:00Z', 20), // 12-18Z London
    row('2026-01-01T20:00:00Z', 30), // 18-24Z New York
    row('2026-01-02T02:00:00Z', 40), // 00-06Z Tokyo
  ];

  const asia = dash.filterJournals(journals, { session: 'Asia' });
  assert.equal(asia.length, 1);
  assert.equal(asia[0].pnl, 10);

  const tokyo = dash.filterJournals(journals, { session: 'Tokyo' });
  assert.equal(tokyo.length, 1);
  assert.equal(tokyo[0].pnl, 40);

  const all = dash.filterJournals(journals, { session: 'Semua Sesi' });
  assert.equal(all.length, 4);
});

test('selectDashboard: session filter reaches the metrics', () => {
  const journals = [row('2026-01-01T07:00:00Z', 100), row('2026-01-01T13:00:00Z', 200)];
  assert.equal(dash.selectDashboard(journals, { session: 'Asia' }).metrics.totalTrades, 1);
  assert.equal(dash.selectDashboard(journals, { session: 'Semua Sesi' }).metrics.totalTrades, 2);
});