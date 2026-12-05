// subscription.js - Subscription lifecycle, Xendit payment checkout, and status checks
const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { authenticateToken } = require('./auth');

const MONTHLY_PRICE_IDR = 120000;

// POST /api/subscription/checkout - Initiate Xendit checkout session
router.post('/checkout', authenticateToken, async (req, res) => {
  try {
    const user = await db.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const plan = ['pro', 'enterprise'].includes(req.body.plan) ? req.body.plan : 'pro';
    const price = plan === 'enterprise' ? 499000 : 120000;
    const invoiceId = `inv-ht-${Date.now()}-${user.id.substring(0, 6)}`;
    const checkoutUrl = `https://checkout.xendit.co/web/${invoiceId}`;

    // In a live environment, this calls Xendit's Invoice API:
    // await xenditClient.Invoice.createInvoice({ external_id, amount, payer_email, ... });

    // Immediate activation only in non-production / demo mode.
    const autoActivate =
      (process.env.NODE_ENV !== 'production') &&
      (req.query.auto_activate === 'true' || req.body.auto_activate === true);
    if (autoActivate) {
      const nextBilling = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      await db.updateUser(user.id, { subscription_status: 'active', subscription_plan: plan });
      await db.activateSubscription(user.id, invoiceId, nextBilling, plan);
    }

    res.json({
      invoice_id: invoiceId,
      plan,
      amount: price,
      currency: 'IDR',
      description: 'HunterTrades Journal - 1 Month Unlimited AI Coach Review',
      checkout_url: checkoutUrl,
      status: autoActivate ? 'active' : 'pending_payment',
      auto_activated: autoActivate
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create subscription checkout', details: error.message });
  }
});

// GET /api/subscription/status - Retrieve current user subscription status
router.get('/status', authenticateToken, async (req, res) => {
  try {
    const user = await db.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isActive = user.subscription_status === 'active';

    // 14-day trial window from account creation
    const trialEndsAt = new Date(new Date(user.created_at).getTime() + 14 * 24 * 60 * 60 * 1000);
    const msLeft = trialEndsAt.getTime() - Date.now();

    const plan = user.subscription_plan || 'pro';
    const planCost = plan === 'enterprise' ? 'Rp 499.000' : 'Rp 120.000';
    const endsAt = user.subscription_ends_at ? new Date(user.subscription_ends_at) : null;

    res.json({
      user_id: user.id,
      subscription_status: user.subscription_status || 'inactive',
      subscription_plan: plan,
      is_active: isActive,
      monthly_cost: isActive ? planCost : null,
      unlocked_features: {
        unlimited_ai_reviews: isActive,
        advanced_analytics: isActive,
        priority_support: isActive
      },
      next_billing_date: isActive ? (endsAt ? endsAt.toISOString() : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()) : null,
      trial: {
        expires_at: trialEndsAt.toISOString(),
        days_left: Math.max(0, Math.ceil(msLeft / (24 * 60 * 60 * 1000))),
        active: !isActive && msLeft > 0,
        expired: !isActive && msLeft <= 0
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch subscription status', details: error.message });
  }
});

// POST /api/subscription/webhook - Xendit payment notification webhook
router.post('/webhook', async (req, res) => {
  const { external_id, status, user_id } = req.body;

  try {
    if (status === 'PAID' && user_id) {
      const nextBilling = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      await db.activateSubscription(user_id, external_id, nextBilling, 'pro');
      return res.json({ received: true, message: 'User subscription activated' });
    }
    res.json({ received: true, status });
  } catch (error) {
    res.status(500).json({ error: 'Webhook processing failed', details: error.message });
  }
});

module.exports = router;
