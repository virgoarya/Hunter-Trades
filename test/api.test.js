// test/api.test.js - Automated API acceptance test suite for HunterTrades Journal
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../backend/src/server');
const { pool } = require('../backend/src/db');

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('GET /api/health returns 200 and healthy status', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, 'healthy');
  assert.equal(data.service, 'HunterTrades Journal API');
});

test('Auth flow: callback, profile, and logout', async () => {
  // Callback demo code login
  const cbRes = await fetch(`${baseUrl}/api/auth/callback?code=demo_code`, {
    headers: { Accept: 'application/json' }
  });
  assert.equal(cbRes.status, 200);
  const authData = await cbRes.json();
  assert.ok(authData.token, 'Token must be issued');
  assert.ok(authData.user, 'User object must be returned');

  const token = authData.token;

  // GET /api/auth/me with valid Bearer token
  const meRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  assert.equal(meRes.status, 200);
  const meData = await meRes.json();
  assert.equal(meData.id, authData.user.id);
  assert.equal(meData.discord_id, authData.user.discord_id);

  // POST /api/auth/logout
  const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` }
  });
  assert.equal(logoutRes.status, 200);
  const logoutData = await logoutRes.json();
  assert.equal(logoutData.success, true);
});

test('Auth route requires authorization token', async () => {
  const res = await fetch(`${baseUrl}/api/journals`);
  assert.equal(res.status, 401);
});

test('Journals CRUD lifecycle', async () => {
  // Authenticate first
  const cbRes = await fetch(`${baseUrl}/api/auth/callback?code=demo_code`, {
    headers: { Accept: 'application/json' }
  });
  const { token, user } = await cbRes.json();
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };

  // 1. Create journal
  const createRes = await fetch(`${baseUrl}/api/journals`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      symbol: 'ETHUSDT',
      position: 'LONG',
      pnl: 120.5,
      emotion: 'Confident',
      notes: 'Clean bounce off support with solid risk management and confluence.'
    })
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.ok(created.id);
  assert.equal(created.symbol, 'ETHUSDT');
  assert.equal(created.position, 'LONG');

  const journalId = created.id;

  // 2. Read single journal
  const getRes = await fetch(`${baseUrl}/api/journals/${journalId}`, { headers });
  assert.equal(getRes.status, 200);
  const retrieved = await getRes.json();
  assert.equal(retrieved.id, journalId);
  assert.equal(retrieved.symbol, 'ETHUSDT');

  // 3. Update journal
  const updateRes = await fetch(`${baseUrl}/api/journals/${journalId}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      pnl: 180.0,
      notes: 'Trailing stop hit higher target.'
    })
  });
  assert.equal(updateRes.status, 200);
  const updated = await updateRes.json();
  assert.equal(updated.pnl, 180.0);
  assert.equal(updated.notes, 'Trailing stop hit higher target.');

  // 4. List journals
  const listRes = await fetch(`${baseUrl}/api/journals`, { headers });
  assert.equal(listRes.status, 200);
  const list = await listRes.json();
  assert.ok(Array.isArray(list));
  assert.ok(list.some((j) => j.id === journalId));

  // 5. Delete journal
  const delRes = await fetch(`${baseUrl}/api/journals/${journalId}`, {
    method: 'DELETE',
    headers
  });
  assert.equal(delRes.status, 200);

  // 6. Verify deleted
  const getAfterDel = await fetch(`${baseUrl}/api/journals/${journalId}`, { headers });
  assert.equal(getAfterDel.status, 404);
});

test('Screenshots upload and retrieval', async () => {
  const cbRes = await fetch(`${baseUrl}/api/auth/callback?code=demo_code`, {
    headers: { Accept: 'application/json' }
  });
  const { token } = await cbRes.json();
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };

  // Create a journal to link screenshot to
  const journalRes = await fetch(`${baseUrl}/api/journals`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      symbol: 'SOLUSDT',
      position: 'SHORT',
      pnl: -25.0
    })
  });
  const journal = await journalRes.json();

  // Upload screenshot
  const shotRes = await fetch(`${baseUrl}/api/screenshots`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      journal_id: journal.id,
      type: 'entry',
      url: 'https://storage.huntertrades.com/screenshots/test-entry.png'
    })
  });
  assert.equal(shotRes.status, 201);
  const screenshot = await shotRes.json();
  assert.ok(screenshot.id);
  assert.equal(screenshot.journal_id, journal.id);
  assert.equal(screenshot.type, 'entry');

  // Retrieve screenshot
  const getShot = await fetch(`${baseUrl}/api/screenshots/${screenshot.id}`, { headers });
  assert.equal(getShot.status, 200);
  const retrievedShot = await getShot.json();
  assert.equal(retrievedShot.id, screenshot.id);
});

test('Tiers calculation and scoring', async () => {
  const cbRes = await fetch(`${baseUrl}/api/auth/callback?code=demo_code`, {
    headers: { Accept: 'application/json' }
  });
  const { token, user } = await cbRes.json();
  const headers = { Authorization: `Bearer ${token}` };

  const tierRes = await fetch(`${baseUrl}/api/tiers/${user.id}`, { headers });
  assert.equal(tierRes.status, 200);
  const tierData = await tierRes.json();
  assert.equal(tierData.user_id, user.id);
  assert.ok(tierData.current_tier);
  assert.ok(typeof tierData.points.total === 'number');
  assert.ok(tierData.stats);
  // Ladder pinned: Novice 0 → Apprentice 500 → Disciplined 1500 → Master 3000 → Apex 5000
  const { TIERS } = require('../backend/src/routes/tiers');
  assert.deepEqual(TIERS.map((t) => t.minPoints), [0, 500, 1500, 3000, 5000]);
});

test('Subscription checkout and status check', async () => {
  const cbRes = await fetch(`${baseUrl}/api/auth/callback?code=demo_code`, {
    headers: { Accept: 'application/json' }
  });
  const { token, user } = await cbRes.json();
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };

  // Status before checkout
  const statusRes = await fetch(`${baseUrl}/api/subscription/status`, { headers });
  assert.equal(statusRes.status, 200);

  // Checkout with auto_activate simulation
  const checkoutRes = await fetch(`${baseUrl}/api/subscription/checkout`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ auto_activate: true })
  });
  assert.equal(checkoutRes.status, 200);
  const checkoutData = await checkoutRes.json();
  assert.equal(checkoutData.currency, 'IDR');
  assert.equal(checkoutData.status, 'active');

  // Status after checkout
  const updatedStatusRes = await fetch(`${baseUrl}/api/subscription/status`, { headers });
  const updatedStatus = await updatedStatusRes.json();
  assert.equal(updatedStatus.is_active, true);
  assert.equal(updatedStatus.unlocked_features.unlimited_ai_reviews, true);
});

test('AI Review generation and caching', async () => {
  const cbRes = await fetch(`${baseUrl}/api/auth/callback?code=demo_code`, {
    headers: { Accept: 'application/json' }
  });
  const { token } = await cbRes.json();
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };

  // Create a journal entry
  const journalRes = await fetch(`${baseUrl}/api/journals`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      symbol: 'BTCUSDT',
      position: 'LONG',
      pnl: 350.0,
      emotion: 'Confident',
      notes: 'Breakout above key daily level with volume expansion.'
    })
  });
  const journal = await journalRes.json();

  // Request AI review
  const reviewRes = await fetch(`${baseUrl}/api/ai/review/${journal.id}`, {
    method: 'POST',
    headers
  });
  assert.equal(reviewRes.status, 201);
  const reviewData = await reviewRes.json();
  assert.ok(reviewData.review);
  assert.equal(reviewData.cached, false);
  assert.ok(reviewData.review.score > 0);

  // Request again (should be cached)
  const cachedReviewRes = await fetch(`${baseUrl}/api/ai/review/${journal.id}`, {
    method: 'POST',
    headers
  });
  assert.equal(cachedReviewRes.status, 200);
  const cachedData = await cachedReviewRes.json();
  assert.equal(cachedData.cached, true);

  // GET AI review
  const getReviewRes = await fetch(`${baseUrl}/api/ai/review/${journal.id}`, { headers });
  assert.equal(getReviewRes.status, 200);
});

test('Admin environment configuration endpoints', async () => {
  const cbRes = await fetch(`${baseUrl}/api/auth/callback?code=demo_code`, {
    headers: { Accept: 'application/json' }
  });
  const { token } = await cbRes.json();
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };

  // GET /api/admin/env
  const envRes = await fetch(`${baseUrl}/api/admin/env`, { headers });
  assert.equal(envRes.status, 200);
  const envData = await envRes.json();
  assert.ok(envData.configs);
  assert.ok(envData.configs.DISCORD_SERVER_ID);

  // PUT /api/admin/env (update single key)
  const updateRes = await fetch(`${baseUrl}/api/admin/env`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      key: 'DISCORD_SERVER_ID',
      value: '999888777666555444'
    })
  });
  assert.equal(updateRes.status, 200);

  // Verify updated value
  const verifyRes = await fetch(`${baseUrl}/api/admin/env`, { headers });
  const verifyData = await verifyRes.json();
  assert.equal(verifyData.configs.DISCORD_SERVER_ID, '999888777666555444');
});

test('WaveScore returns 0-100 with 5 pillars', async () => {
  const cbRes = await fetch(`${baseUrl}/api/auth/callback?code=demo_code`, { headers: { Accept: 'application/json' } });
  const { token } = await cbRes.json();
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const createRes = await fetch(`${baseUrl}/api/journals`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      symbol: 'BTCUSDT',
      position: 'LONG',
      entry_time: new Date(Date.now() - 2 * 3600000).toISOString(),
      exit_time: new Date().toISOString(),
      pnl: 42.5,
      emotion: 'Confident',
      risk_pct: 1,
      position_size: 1,
      stop_loss: 0.5,
      take_profit: 0.8,
      account_balance_at_trade: 10000
    })
  });
  assert.equal(createRes.status, 201);
  const journal = await createRes.json();

  const scoreRes = await fetch(`${baseUrl}/api/analytics/wave-score/${journal.id}`, { headers });
  assert.equal(scoreRes.status, 200);
  const body = await scoreRes.json();
  assert.ok(body.waveScore.score >= 0 && body.waveScore.score <= 100);
  assert.equal(Object.keys(body.waveScore.pillars).length, 5);
  assert.equal(typeof body.waveScore.pillars.entry.score, 'number');

  const delRes = await fetch(`${baseUrl}/api/journals/${journal.id}`, { method: 'DELETE', headers });
  assert.equal(delRes.status, 200);
});

test('Journal CSV export filters by range and escapes CSV', async () => {
  const cbRes = await fetch(`${baseUrl}/api/auth/callback?code=demo_code`, { headers: { Accept: 'application/json' } });
  const { token } = await cbRes.json();
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const before = await (await fetch(`${baseUrl}/api/journals`, { headers })).json();
  const beforeCount = before.length;

  const created = [];
  for (let i = 0; i < 3; i++) {
    const res = await fetch(`${baseUrl}/api/journals`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        symbol: `TEST${i}`,
        position: 'LONG',
        pnl: i,
        emotion: 'Neutral',
        notes: 'note with, comma'
      })
    });
    assert.equal(res.status, 201);
    created.push((await res.json()).id);
  }

  const exportRes = await fetch(`${baseUrl}/api/journals/export?range=30`, { headers });
  assert.equal(exportRes.status, 200);
  const csv = await exportRes.text();
  const lines = csv.trimEnd().split('\n');
  assert.equal(lines[0], 'date,symbol,position,entry_time,pnl,emotion,notes');
  assert.equal(lines.length - 1, beforeCount + 3);
  for (let i = 0; i < 3; i++) assert.ok(csv.includes(`TEST${i}`));
  assert.ok(csv.includes('note with, comma'));

  const emptyRes = await fetch(`${baseUrl}/api/journals/export?range=0`, { headers });
  assert.equal(emptyRes.status, 200);
  const emptyLines = (await emptyRes.text()).trimEnd().split('\n');
  assert.equal(emptyLines.length, 1);

  for (const id of created) {
    await fetch(`${baseUrl}/api/journals/${id}`, { method: 'DELETE', headers });
  }
});

test('Shared setup token gives public read-only access or 404', async () => {
  const cbRes = await fetch(`${baseUrl}/api/auth/callback?code=demo_code`, { headers: { Accept: 'application/json' } });
  const { token } = await cbRes.json();
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const journalRes = await fetch(`${baseUrl}/api/journals`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ symbol: 'SHAREUSDT', position: 'SHORT', pnl: -5, emotion: 'Neutral' })
  });
  const journal = await journalRes.json();

  const shareRes = await fetch(`${baseUrl}/api/shared-setups`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ journalId: journal.id, symbol: 'SHAREUSDT', position: 'SHORT', pnl: -5, notes: 'shared test' })
  });
  assert.equal(shareRes.status, 201);
  const body = await shareRes.json();
  const setup = body.setup || body;
  assert.ok(setup.share_token, 'setup must return a share token');

  const publicRes = await fetch(`${baseUrl}/api/share/${setup.share_token}`);
  assert.equal(publicRes.status, 200);
  const publicBody = await publicRes.json();
  assert.equal(publicBody.symbol, 'SHAREUSDT');
  assert.equal(publicBody.position, 'SHORT');

  const badRes = await fetch(`${baseUrl}/api/share/not-a-valid-token`);
  assert.equal(badRes.status, 404);

  const unauthenticatedJournals = await fetch(`${baseUrl}/api/journals`);
  assert.equal(unauthenticatedJournals.status, 401);

  await fetch(`${baseUrl}/api/journals/${journal.id}`, { method: 'DELETE', headers });
});

test('Analytics metrics returns performance stats', async () => {
  const cbRes = await fetch(`${baseUrl}/api/auth/callback?code=demo_code`, { headers: { Accept: 'application/json' } });
  const { token } = await cbRes.json();
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const res = await fetch(`${baseUrl}/api/analytics/metrics?range=30`, { headers });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.range, 30);
  assert.equal(typeof body.total_trades, 'number');
  assert.ok(typeof body.profit_factor === 'number' || body.profit_factor === null);
  assert.ok(Array.isArray(body.pnl_calendar));
  assert.ok(Array.isArray(body.symbol_metrics));
  assert.ok(Array.isArray(body.session_performance));
});

test('Insight reveal limit is 3 per 24h window for free users', async () => {
  const { db } = require('../backend/src/db');
  const cbRes = await fetch(`${baseUrl}/api/auth/callback?code=demo_code`, { headers: { Accept: 'application/json' } });
  const cbJson = await cbRes.json();
  const headers = { Authorization: `Bearer ${cbJson.token}` };
  await db.updateUser(cbJson.user.id, { subscription_status: 'inactive' });
  // Remove any insight rows from prior runs so the window starts clean
  await pool.query('DELETE FROM insight_reveals WHERE user_id = $1', [cbJson.user.id]);

  const statusRes = await fetch(`${baseUrl}/api/analytics/insights/status`, { headers });
  assert.equal(statusRes.status, 200);
  const status = await statusRes.json();
  assert.ok(status.limit === 3 || status.limit === null);

  for (let i = 0; i < 3; i++) {
    const res = await fetch(`${baseUrl}/api/analytics/insights/reveal`, { method: 'POST', headers });
    assert.equal(res.status, 200);
  }

  const limitRes = await fetch(`${baseUrl}/api/analytics/insights/reveal`, { method: 'POST', headers });
  assert.equal(limitRes.status, 429);
  const limitData = await limitRes.json();
  assert.equal(limitData.code, 'INSIGHT_LIMIT');
});
