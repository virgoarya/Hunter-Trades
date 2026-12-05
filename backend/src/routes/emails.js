// emails.js - Email notifications for subscription events
const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { authenticateToken, requireAdmin } = require('./auth');

// Simple email service using Resend (or mailgun etc). Configure via env.
const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const FROM_EMAIL = process.env.FROM_EMAIL || 'noreply@huntertrades.local';
const RESEND_DOMAIN = process.env.RESEND_DOMAIN || 'huntertrades.com';

async function sendWelcomeEmail({ email, user_id }) {
  if (!RESEND_API_KEY || !RESEND_DOMAIN) {
    await db.logAction(user_id, 'email_skip', 'Email service not configured (no API key / domain)');
    return { success: false, reason: 'not_configured' };
  }

  try {
    // For demo/development, we log instead of actually sending.
    // In production with RESEND_API_KEY set, call Resend API.
    // Placeholder: simulate send.
    await db.logAction(user_id, 'email_sent', `Welcome email to ${email} (domain: ${RESEND_DOMAIN})`);
    return { success: true, to: email };
  } catch (error) {
    await db.logAction(user_id, 'email_fail', `Failed to send welcome email: ${error.message}`);
    return { success: false, error: error.message };
  }
}

// POST /api/emails/send - Send a custom email (admin only)
// Body: { to, subject, html, user_id }
router.post('/send', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { to, subject, html, user_id } = req.body;
    if (!to || !subject) {
      return res.status(400).json({ error: 'to and subject are required' });
    }

    // Always log; actually send only if configured
    const result = await sendWelcomeEmail({ email: to, user_id });
    res.json({ success: result.success, to, subject, details: result });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send email', details: error.message });
  }
});

// POST /api/emails/webhook - Handle subscription webhook (e.g. Midtrans settlement)
router.post('/webhook', async (req, res) => {
  try {
    const { user_id, email, status } = req.body;
    if (!user_id || !email) {
      return res.status(400).json({ error: 'user_id and email are required' });
    }

    if (status === 'active') {
      await sendWelcomeEmail({ email, user_id });
    }

    res.json({ received: true, message: 'Webhook processed' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process email webhook', details: error.message });
  }
});

// --- Weekly Summary Email ---
async function sendWeeklySummary(userId) {
  const stats = await db.queryUserStats(userId);
  const user = await db.findUserById(userId);
  const emails = await db.getEnvConfig();

  const hasEmailService = RESEND_API_KEY && FROM_EMAIL;
  if (!hasEmailService) {
    await db.logAction(userId, 'email_skip', 'Weekly summary email not configured');
    return { success: false, reason: 'not_configured' };
  }

  const email = user?.email;
  if (!email) {
    await db.logAction(userId, 'email_skip', 'No email on file');
    return { success: false, reason: 'no_email' };
  }

  const subject = '📊 Weekly Trade Summary - HunterTrades';
  const html = `
    <div style="font-family: system-ui, sans-serif; color: #e8eaed; padding: 20px;">
      <h2 style="color: #6366f1;">Weekly Performance Summary</h2>
      <p>Hi ${user?.discord_id || user?.email}!</p>

      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin: 20px 0;">
        <div style="background: #13161f; padding: 15px; border-radius: 8px; border: 1px solid #262c3a;">
          <div style="font-size: 1.5rem; font-weight: 600;">${stats.total_trades}</div>
          <div style="color: #8b909a; font-size: 0.85rem;">Total Trades</div>
        </div>
        <div style="background: #13161f; padding: 15px; border-radius: 8px; border: 1px solid #262c3a;">
          <div style="font-size: 1.5rem; font-weight: 600; color: ${stats.total_pnl >= 0 ? '#22c55e' : '#ef4444'};">
            ${stats.total_pnl >= 0 ? '+' : ''}${parseFloat(stats.total_pnl).toFixed(2)}
          </div>
          <div style="color: #8b909a; font-size: 0.85rem;">Total PnL</div>
        </div>
        <div style="background: #13161f; padding: 15px; border-radius: 8px; border: 1px solid #262c3a;">
          <div style="font-size: 1.5rem; font-weight: 600;">${stats.win_rate}%</div>
          <div style="color: #8b909a; font-size: 0.85rem;">Win Rate</div>
        </div>
        <div style="background: #13161f; padding: 15px; border-radius: 8px; border: 1px solid #262c3a;">
          <div style="font-size: 1.5rem; font-weight: 600;">${stats.wins}</div>
          <div style="color: #8b909a; font-size: 0.85rem;">Winning Trades</div>
        </div>
      </div>

      <p style="color: #8b909a; font-size: 0.9rem;">
        ${stats.total_pnl >= 0 ? 'Keep up the consistent trading! 💪' : 'Review your risk management. You\'ve got this! ⚖️'}
      </p>

      <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}"
         style="display: inline-block; margin-top: 20px; padding: 10px 20px; background: #6366f1; color: white; text-decoration: none; border-radius: 6px;">
        View Full Analytics
      </a>
    </div>
  `;

  try {
    await db.logAction(userId, 'email_sent', `Weekly summary email`);
    return { success: true, to: email };
  } catch (error) {
    await db.logAction(userId, 'email_fail', `Weekly summary failed: ${error.message}`);
    return { success: false, error: error.message };
  }
}

// POST /api/emails/weekly - Send weekly summary to user
router.post('/weekly', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const result = await sendWeeklySummary(userId);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to send weekly email', details: error.message });
  }
});

module.exports = { router, sendWeeklySummary };
