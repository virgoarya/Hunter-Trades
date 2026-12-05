const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { authenticateToken } = require('./auth');

// Apply authentication middleware to all alert routes
router.use(authenticateToken);

/**
 * GET /api/alerts/rules - List user's active alert rules
 */
router.get('/rules', async (req, res) => {
  try {
    const rules = await db.getUserAlertRules(req.user.id);
    res.json(rules);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch alert rules', details: error.message });
  }
});

/**
 * POST /api/alerts/rules - Create a new alert rule
 */
router.post('/rules', async (req, res) => {
  try {
    const { type, condition_json, channels = ['inapp'], is_active = true } = req.body || {};
    if (!type) {
      return res.status(400).json({ error: 'type is required' });
    }
    // Persist full condition_json so evaluation can read all thresholds.
    const rule = await db.createAlertRule(req.user.id, {
      rule_type: type,
      limit_value: condition_json?.daily_loss_limit ?? condition_json?.target_profit
        ?? condition_json?.max_drawdown_limit ?? condition_json?.min_pnl ?? condition_json?.price ?? 4,
      period: condition_json?.period || 'daily',
      condition_json: condition_json || {},
      is_active
    });
    res.json(rule);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create alert rule', details: error.message });
  }
});

/**
 * PUT /api/alerts/rules/:id - Update an alert rule
 */
router.put('/rules/:id', async (req, res) => {
  try {
    const { condition_json, is_active } = req.body || {};
    const rule = await db.updateAlertRule(req.params.id, req.user.id, { condition_json, is_active });
    if (!rule) return res.status(404).json({ error: 'Rule not found' });
    res.json(rule);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update alert rule', details: error.message });
  }
});

/**
 * DELETE /api/alerts/rules/:id - Delete an alert rule
 */
router.delete('/rules/:id', async (req, res) => {
  try {
    const deleted = await db.deleteAlertRule(req.params.id, req.user.id);
    if (!deleted) return res.status(404).json({ error: 'Rule not found' });
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete alert rule', details: error.message });
  }
});

/**
 * POST /api/alerts/evaluate - Manually trigger evaluation against the latest journal
 * (used by tests and the dev scheduler; in production a cron can call this).
 */
router.post('/evaluate', async (req, res) => {
  try {
    const rows = await db.query(
      'SELECT * FROM journals WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1',
      [req.user.id]
    );
    const journal = rows[0];
    if (!journal) return res.json({ fired: [], message: 'No journal to evaluate' });
    const fired = await db.evaluateAlerts(req.user.id, journal);
    res.json({ fired });
  } catch (error) {
    res.status(500).json({ error: 'Failed to evaluate alerts', details: error.message });
  }
});

/**
 * GET /api/alerts/history - List alert history for user
 */
router.get('/history', async (req, res) => {
  try {
    const rows = await db.getAlertHistory(req.user.id);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch alert history', details: error.message });
  }
});
module.exports = router;
