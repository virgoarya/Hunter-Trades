const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const app = require('../backend/src/server');
const { pool, db } = require('../backend/src/db');
const { JWT_SECRET } = require('../backend/src/routes/auth');

let server;
let baseUrl;
let authToken;
let userId;

const TEST_DISCORD_ID = `alert_test_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

async function setupTestUser() {
  const user = await db.createUser({
    discord_id: TEST_DISCORD_ID,
    email: `${TEST_DISCORD_ID}@test.local`,
    tier: 1,
    subscription_status: 'inactive'
  });
  userId = user.id;
  authToken = jwt.sign(
    { id: userId, discord_id: TEST_DISCORD_ID, email: user.email, role: 'admin' },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

async function createJournalWithDrawdown(pnl, balance) {
  const res = await fetch(`${baseUrl}/api/journals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
    body: JSON.stringify({ symbol: 'TESTUSDT', position: 'SHORT', pnl, account_balance_at_trade: balance, entry_time: new Date().toISOString(), exit_time: new Date().toISOString() })
  });
  return await res.json();
}

async function createRule(type, conditionJson) {
  const res = await fetch(`${baseUrl}/api/alerts/rules`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
    body: JSON.stringify({ type, condition_json: conditionJson })
  });
  return await res.json();
}

async function getAlertHistory() {
  const res = await fetch(`${baseUrl}/api/alerts/history`, { headers: { Authorization: `Bearer ${authToken}` } });
  return await res.json();
}

async function clearTestData() {
  await pool.query('DELETE FROM alert_history WHERE user_id = $1', [userId]);
  await pool.query('DELETE FROM alert_rules WHERE user_id = $1', [userId]);
  await pool.query('DELETE FROM journals WHERE user_id = $1', [userId]);
  await pool.query('DELETE FROM users WHERE id = $1', [userId]);
}

test.before(async () => {
  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
  await setupTestUser();
});

test.after(async () => {
  await clearTestData();
  await new Promise((resolve) => server.close(resolve));
});

test('Alert system: daily drawdown detection', async () => {
  const rule = await createRule('daily_drawdown', { daily_loss_limit: 4 });
  assert.ok(rule.id, 'Rule should be created');

  const journal = await createJournalWithDrawdown(-5000, 100000);
  assert.ok(journal.alerts, 'Journal should have alerts');
  assert.equal(journal.alerts.length, 1, 'Should have 1 alert');
  assert.equal(journal.alerts[0].type, 'daily_drawdown', 'Alert should be daily drawdown');

  const history = await getAlertHistory();
  assert.equal(history.length, 1, 'Should have 1 alert in history');
  assert.equal(history[0].alert_type, 'daily_drawdown', 'History should contain daily drawdown alert');

  const journal2 = await createJournalWithDrawdown(-3000, 100000);
  assert.equal(journal2.alerts.length, 0, 'Should not duplicate alerts for same day');
});

test('Alert system: target profit fires', async () => {
  await pool.query('DELETE FROM alert_history WHERE user_id = $1', [userId]);
  await pool.query('DELETE FROM alert_rules WHERE user_id = $1', [userId]);
  await pool.query('DELETE FROM journals WHERE user_id = $1', [userId]);

  const rule = await createRule('target_profit', { target_profit: 5000 });
  assert.ok(rule.id, 'target_profit rule created');

  const journal = await createJournalWithDrawdown(6000, 100000);
  assert.equal(journal.alerts.length, 1, 'Should fire target_profit');
  assert.equal(journal.alerts[0].type, 'target_profit', 'Alert should be target_profit');
});

test('Alert system: trade_close fires per trade without threshold', async () => {
  await pool.query('DELETE FROM alert_history WHERE user_id = $1', [userId]);
  await pool.query('DELETE FROM alert_rules WHERE user_id = $1', [userId]);
  await pool.query('DELETE FROM journals WHERE user_id = $1', [userId]);

  const rule = await createRule('trade_close', {});
  assert.ok(rule.id, 'trade_close rule created');

  const j1 = await createJournalWithDrawdown(100, 100000);
  const j2 = await createJournalWithDrawdown(-50, 100000);
  assert.ok(j1.alerts, 'Journal 1 should have alerts');
  assert.ok(j2.alerts, 'Journal 2 should have alerts');
  assert.ok(j1.alerts.some(a => a.type === 'trade_close'), 'Should fire trade_close on first trade');
  assert.ok(j2.alerts.some(a => a.type === 'trade_close'), 'Should fire trade_close on second trade (dedup per trade id)');
});

test('Alert system: max_drawdown fires from peak', async () => {
  await pool.query('DELETE FROM alert_history WHERE user_id = $1', [userId]);
  await pool.query('DELETE FROM alert_rules WHERE user_id = $1', [userId]);
  await pool.query('DELETE FROM journals WHERE user_id = $1', [userId]);

  const rule = await createRule('max_drawdown', { max_drawdown_limit: 10 });
  assert.ok(rule.id, 'max_drawdown rule created');

  // Build up a peak then drop hard.
  await createJournalWithDrawdown(20000, 100000);
  const j = await createJournalWithDrawdown(-30000, 100000);
  assert.ok(j.alerts, 'Journal should have alerts');
  assert.ok(j.alerts.some(a => a.type === 'max_drawdown'), 'Should fire max_drawdown when peak-to-trough exceeds 10%');
});