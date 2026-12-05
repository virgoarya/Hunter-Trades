// push.js - Push Notification API (Service Worker integration)
const express = require('express');
const webPush = require('web-push');
const crypto = require('crypto');

const router = express.Router();

// VAPID keys from environment (or generate for development)
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || 'BPv9dM9X6t3nZ4kY2wR5qL8sT1oO0nN7mM3kK1jJ5hH4gG2fF7dD6cC5bB4aA3zZ0yYxw6vU5tS4rR3qQ2pP1oO0n';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || '6n5B6n5B6n5B6n5B6n5B6n5B6n5B6n5B6n5B6n5B6n5B';

// web-push expects the public key WITHOUT the leading 'B' (or the key is ignored)
const vapidPublicKey = VAPID_PUBLIC_KEY?.startsWith('B') && VAPID_PUBLIC_KEY.length === 88
  ? VAPID_PUBLIC_KEY.slice(1)
  : VAPID_PUBLIC_KEY;

if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webPush.setVapidDetails(
    'mailto:admin@huntertrades.test',
    vapidPublicKey,
    VAPID_PRIVATE_KEY
  );
}

// Store push subscriptions (in-memory for now, use Redis/DB in production)
const pushSubscriptions = new Map(); // userId -> subscription

/**
 * Subscribe to push notifications
 * POST /api/push/subscribe
 */
router.post('/subscribe', async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const subscription = req.body;
    if (!subscription || !subscription.endpoint) {
      return res.status(400).json({ error: 'Invalid subscription' });
    }

    // Store subscription
    pushSubscriptions.set(userId, subscription);

    // Return VAPID public key for client verification
    res.json({
      success: true,
      publicKey: VAPID_PUBLIC_KEY
    });
  } catch (error) {
    res.status(500).json({ error: 'Subscription failed', details: error.message });
  }
});

/**
 * Unsubscribe from push notifications
 * DELETE /api/push/unsubscribe
 */
router.delete('/unsubscribe', async (req, res) => {
  try {
    const userId = req.user?.id;
    if (userId) {
      pushSubscriptions.delete(userId);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Unsubscription failed', details: error.message });
  }
});

/**
 * Send notification to user
 * POST /api/push/notify/:userId
 * Admin/internal endpoint
 */
router.post('/notify/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    const subscription = pushSubscriptions.get(userId);

    if (!subscription) {
      return res.status(404).json({ error: 'User not subscribed' });
    }

    const payload = JSON.stringify({
      title: req.body.title,
      body: req.body.body,
      url: req.body.url || '/',
      tag: req.body.tag || 'ht-notification',
      type: req.body.type || 'alert'
    });

    await webPush.sendNotification(subscription, payload);
    res.json({ success: true });
  } catch (error) {
    if (error.statusCode === 410 || error.statusCode === 404) {
      pushSubscriptions.delete(req.params.userId);
    }
    res.status(500).json({ error: 'Notification failed', details: error.message });
  }
});

/**
 * Send breach warning notification
 * POST /api/push/breach/:userId
 */
router.post('/breach/:userId', async (req, res) => {
  const userId = req.params.userId;
  const subscription = pushSubscriptions.get(userId);

  if (!subscription) {
    return res.status(404).json({ error: 'User not subscribed' });
  }

  const payload = JSON.stringify({
    title: '⚠️ Breach Warning!',
    body: `Risk limit exceeded. Review your trades and adjust position size.`,
    url: '/risk',
    tag: 'breach-alert',
    type: 'breach'
  });

  try {
    await webPush.sendNotification(subscription, payload);
    res.json({ success: true });
  } catch (error) {
    if (error.statusCode === 410 || error.statusCode === 404) {
      pushSubscriptions.delete(userId);
      res.json({ success: true, message: 'User unsubscribed' });
    } else {
      res.status(500).json({ error: 'Notification failed', details: error.message });
    }
  }
});

/**
 * Send tier upgrade notification
 * POST /api/push/tier/:userId
 */
router.post('/tier/:userId', async (req, res) => {
  const userId = req.params.userId;
  const subscription = pushSubscriptions.get(userId);

  if (!subscription) {
    return res.status(404).json({ error: 'User not subscribed' });
  }

  const payload = JSON.stringify({
    title: '🎉 Tier Upgrade!',
    body: `Congratulations! You've reached the ${req.body.tierName} tier.`,
    url: '/tier',
    tag: 'tier-upgrade',
    type: 'milestone'
  });

  try {
    await webPush.sendNotification(subscription, payload);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Notification failed', details: error.message });
  }
});

/**
 * Send weekly summary notification
 * POST /api/push/summary/:userId
 */
router.post('/summary/:userId', async (req, res) => {
  const userId = req.params.userId;
  const subscription = pushSubscriptions.get(userId);

  if (!subscription) {
    return res.status(404).json({ error: 'User not subscribed' });
  }

  const payload = JSON.stringify({
    title: '📊 Weekly Trade Summary',
    body: `Weekly PnL: ${req.body.pnl.toFixed(2)}. Keep trading consistently!`,
    url: '/analytics',
    tag: 'weekly-summary',
    type: 'summary'
  });

  try {
    await webPush.sendNotification(subscription, payload);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Notification failed', details: error.message });
  }
});

/**
 * Get VAPID public key for client initialization
 * GET /api/push/vapid
 */
router.get('/vapid', (req, res) => {
  res.json({ publicKey: VAPID_PUBLIC_KEY });
});

module.exports = router;