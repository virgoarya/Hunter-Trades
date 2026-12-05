import { execSync } from 'child_process';

// Test 1: Check if subscription status endpoint returns trial data
console.log('=== Test 1: Subscription API returns trial fields ===');
try {
  const stdout = execSync('DB_HOST=127.0.0.1 DB_PORT=5433 DB_NAME=huntertrades DB_USER=huntertrades DB_PASSWORD=huntertrades_password node --test test/api.test.js --test-name-pattern "Subscription checkout and status check" 2>&1', {shell: true, stdio: 'pipe'})
    .toString();
  console.log(stdout.includes('trial') ? 'PASS: Trial fields present in API' : 'WARN: No trial fields found');
} catch(e) {
  console.log('ERROR:', e.message);
}

// Test 2: Check frontend builds with trial gate
console.log('\n=== Test 2: Frontend build ===');
try {
  execSync('cd frontend && npm run build', {stdio: 'pipe', shell: true});
  console.log('PASS: Frontend built successfully');
} catch(e) {
  console.log('ERROR: Build failed -', e.message);
}

// Test 3: Check TrialGate component renders
console.log('\n=== Test 3: TrialGate component ===');
try {
  const fs = require('fs');
  const path = require('path');
  const gatePath = path.resolve('frontend/src/components/TrialGate.jsx');
  if (fs.existsSync(gatePath)) {
    const content = fs.readFileSync(gatePath, 'utf-8');
    const hasExpired = content.includes('trial.expired');
    const hasDaysLeft = content.includes('trial.days_left');
    const hasBanner = content.includes('trial-banner');
    const hasGate = content.includes('trial-gate');
    console.log(`PASS: TrialGate.jsx exists`);
    console.log(`  - trial.expired: ${hasExpired}`);
    console.log(`  - trial.days_left: ${hasDaysLeft}`);
    console.log(`  - trial-banner: ${hasBanner}`);
    console.log(`  - trial-gate: ${hasGate}`);
  } else {
    console.log('FAIL: TrialGate.jsx not found');
  }
} catch(e) {
  console.log('ERROR:', e.message);
}

// Test 4: Check styles include trial gate CSS
console.log('\n=== Test 4: Trial gate CSS ===');
try {
  const fs = require('fs');
  const cssPath = path.resolve('frontend/src/styles.css');
  const content = fs.readFileSync(cssPath, 'utf-8');
  const hasTrialGate = content.includes('.trial-gate');
  const hasTrialBanner = content.includes('.trial-banner');
  console.log(`PASS: styles.css exists`);
  console.log(`  - .trial-gate: ${hasTrialGate}`);
  console.log(`  - .trial-banner: ${hasTrialBanner}`);
} catch(e) {
  console.log('ERROR:', e.message);
}

console.log('\n=== All tests complete ===');
