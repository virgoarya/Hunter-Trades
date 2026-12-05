// payment.js - Midtrans Subscription & Payment Integration
const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { db } = require('../db');
const { authenticateToken } = require('./auth');
const https = require('https');

const MIDTRANS_SERVER_KEY = process.env.MIDTRANS_SERVER_KEY || 'SB-Mid-server-XXXXX';
const AUTH_STRING = Buffer.from(MIDTRANS_SERVER_KEY + ':').toString('base64');

// Verify Midtrans notification signature
function verifyMidtransSignature({ order_id, status_code, gross_amount, signature_key }) {
  const expected = crypto
    .createHash('sha512')
    .update(`${order_id}${status_code}${gross_amount}${MIDTRANS_SERVER_KEY}`)
    .digest('hex');
  return expected === signature_key;
}

// Amounts for each plan
const PLAN_AMOUNTS = {
  pro: 120000,
  enterprise: 499000
};

// POST /api/payment/checkout - Create Snap Token
router.post('/checkout', authenticateToken, async (req, res) => {
  try {
    const user = await db.findUserById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const orderId = `order-${Date.now()}-${user.id.substring(0, 8)}`;
    const plan = ['pro', 'enterprise'].includes(req.body.plan) ? req.body.plan : 'pro';
    const grossAmount = PLAN_AMOUNTS[plan] || PLAN_AMOUNTS.pro;

    // Persist order+plan so the webhook activates with the correct plan
    await db.createPaymentOrder(orderId, user.id, plan, grossAmount);

    const payload = JSON.stringify({
      transaction_details: {
        order_id: orderId,
        gross_amount: grossAmount
      },
      customer_details: {
        first_name: (user.email || '').split('@')[0] || 'HunterTrades',
        email: user.email || undefined
      },
      custom_field1: user.id
    });

    const isProd = process.env.MIDTRANS_IS_PRODUCTION === 'true';
    const options = {
      hostname: isProd ? 'app.midtrans.com' : 'app.sandbox.midtrans.com',
      path: '/snap/v1/transactions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${AUTH_STRING}`
      }
    };

    const request = https.request(options, (response) => {
      let data = '';
      response.on('data', chunk => data += chunk);
      response.on('end', () => {
        try {
          const result = JSON.parse(data);
          res.json({ token: result.token, redirect_url: result.redirect_url });
        } catch (err) {
          res.status(500).json({ error: 'Invalid response from Midtrans', details: data });
        }
      });
    });

    request.on('error', (err) => {
      res.status(500).json({ error: 'Midtrans connection failed', details: err.message });
    });

    request.write(payload);
    request.end();

  } catch (error) {
    res.status(500).json({ error: 'Checkout failed', details: error.message });
  }
});

// POST /api/payment/webhook - Midtrans Notification
router.post('/webhook', async (req, res) => {
  const { order_id, status_code, gross_amount, signature_key, transaction_status, custom_field1: userId } = req.body;

  // 1. Verify signature to prevent spoofed webhooks
  if (!verifyMidtransSignature({ order_id, status_code, gross_amount, signature_key })) {
    return res.status(403).json({ error: 'Invalid signature' });
  }

  // 2. Only process successful settlements
  if (transaction_status === 'settlement' || transaction_status === 'capture') {
    const targetUserId = userId;
    if (targetUserId) {
      try {
        // Read the stored plan and amount to activate with correct values
        const order = await db.getPaymentOrder(order_id);
        const plan = order?.plan || order[0]?.plan || 'pro';
        const nextBilling = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
        await db.activateSubscription(targetUserId, order_id, nextBilling, plan);
        await db.updatePaymentOrderStatus(order_id, 'completed');
        await db.logAction(targetUserId, 'subscription_activated', `Midtrans order ${order_id} plan=${plan}`);
      } catch (err) {
        console.error('Failed to activate subscription:', err);
      }
    }
  }

  // 3. Always respond 200 to prevent Midtrans retries
  res.status(200).send('OK');
});

module.exports = router;
