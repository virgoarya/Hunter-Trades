import http from 'node:http';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/server.js';
import { pool } from '../src/db.js';

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('Trading Plans CRUD', async () => {
  const cbRes = await fetch(`${baseUrl}/api/auth/callback?code=demo_code`, { headers: { Accept: 'application/json' } });
  const { token } = await cbRes.json();
  const headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };
  
  const rulesRes = await fetch(`${baseUrl}/api/trading-plans/rules`, { headers });
  assert.equal(rulesRes.status, 200);
  
  const createRes = await fetch(`${baseUrl}/api/trading-plans`, { method: 'POST', headers, body: JSON.stringify({rules: [{id:'trend', label:'Trend', required:true, checked:true}]}) });
  const plan = await createRes.json();
  console.log('plan:', plan.id, plan.rules?.length);
  
  const listRes = await fetch(`${baseUrl}/api/trading-plans`, { headers });
  const plans = await listRes.json();
  console.log('plans count:', plans.length);
  
  const approveRes = await fetch(`${baseUrl}/api/trading-plans/${plan.id}/approve`, { method: 'PUT', headers });
  const approved = await approveRes.json();
  console.log('approved:', approved.is_approved);
});
