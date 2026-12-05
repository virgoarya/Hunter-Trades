// admin.js - Superadmin environment variables & feature flags management
const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { authenticateToken, requireAdmin } = require('./auth');

router.use(authenticateToken);
router.use(requireAdmin);

// GET /api/admin/env - Retrieve all environment config variables
router.get('/env', async (req, res) => {
  try {
    const config = await db.getEnvConfig();
    res.json({ configs: config });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve environment configs' });
  }
});

// PUT /api/admin/env - Update environment config variable(s)
router.put('/env', async (req, res) => {
  const { key, value, configs } = req.body;

  try {
    // Support either single key/value or bulk object
    if (key && value !== undefined) {
      await db.setEnvConfig(key, String(value));
      return res.json({ success: true, updated: { [key]: value } });
    }

    if (configs && typeof configs === 'object') {
      const updated = {};
      for (const [k, v] of Object.entries(configs)) {
        await db.setEnvConfig(k, String(v));
        updated[k] = v;
      }
      return res.json({ success: true, updated });
    }

    res.status(400).json({ error: 'Please provide { key, value } or { configs: { ... } }' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update environment config' });
  }
});

// --- User Management ---

// GET /api/admin/users - List all users
router.get('/users', async (req, res) => {
  try {
    const rows = await db.getUsers();
    res.json({ users: rows.map(r => ({
      id: r.id,
      discord_id: r.discord_id,
      email: r.email,
      tier: r.tier,
      subscription_status: r.subscription_status,
      subscription_ends_at: r.subscription_ends_at
    })) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// DELETE /api/admin/users/:id - Deactivate user
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.deactivateSubscription(id);
    await db.logAction(null, 'user_deactivated', `Admin deactivated user ${id}`);
    res.json({ success: true, message: 'User deactivated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// --- System Logs ---

// GET /api/admin/logs - Retrieve recent system logs
router.get('/logs', async (req, res) => {
  try {
    const rows = await db.getLogs();
    res.json({ logs: rows.map(r => ({
      id: r.id,
      action: r.action,
      detail: r.detail,
      created_at: r.created_at
    })) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
});

// --- Deployment ---

// POST /api/admin/deploy - Trigger deployment
router.post('/deploy', async (req, res) => {
  try {
    const { type, branch } = req.body || {};
    const deploymentId = `deploy-${Date.now()}`;

    // Simulate deployment progress
    await db.logAction(null, 'deployment_triggered', `Type: ${type || 'full'}, Branch: ${branch || 'main'}`);

    // Simulate async deploy (no-op for now)
    res.json({
      success: true,
      message: `Deployment triggered: ${type || 'full'} on ${branch || 'main'}`,
      deploymentId,
      status: 'queued'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to trigger deployment' });
  }
});

// GET /api/admin/deploy/status - Check deployment status
router.get('/deploy/status', async (req, res) => {
  try {
    const rows = await db.getLogs();
    const deployments = rows
      .filter(r => r.action === 'deployment_triggered')
      .map(r => ({
        id: r.detail?.split('Deployment triggered: ')[1] || r.id,
        type: r.detail?.match(/Type: (\w+)/)?.[1] || 'full',
        branch: r.detail?.match(/Branch: (.+)/)?.[1] || 'main',
        status: 'completed',
        startedAt: r.created_at,
        completedAt: r.created_at,
        logsUrl: '/api/admin/logs'
      }));
    const latestDeployment = deployments[0] || null;

    res.json({
      currentDeployment: null,
      latestDeployment
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch deployment status' });
  }
});

// --- Prop Firm Rules Management ---

// GET /api/admin/rules - List all prop firm rules
router.get('/rules', async (req, res) => {
  try {
    const rows = await db.getActiveRules();
    res.json({ rules: rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch rules' });
  }
});

// POST /api/admin/rules - Create a new prop firm rule
router.post('/rules', async (req, res) => {
  try {
    const { rule_type, limit_value, period, is_active } = req.body;
    if (!rule_type || limit_value === undefined || !period) {
      return res.status(400).json({ error: 'rule_type, limit_value, and period are required' });
    }
    const validPeriods = ['daily', 'weekly', 'monthly'];
    if (!validPeriods.includes(period)) {
      return res.status(400).json({ error: `period must be one of: ${validPeriods.join(', ')}` });
    }
    const rule = await db.createRule({ rule_type, limit_value: Number(limit_value), period, is_active: is_active !== undefined ? is_active : true });
    await db.logAction(req.user?.id, 'rule_created', `Created prop firm rule ${rule_type} (limit ${limit_value}, period ${period})`);
    res.status(201).json(rule);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create rule' });
  }
});

// PUT /api/admin/rules/:id - Update a prop firm rule
router.put('/rules/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rule_type, limit_value, period, is_active } = req.body;
    const rule = await db.updateRule(id, { rule_type, limit_value: limit_value !== undefined ? Number(limit_value) : undefined, period, is_active });
    await db.logAction(req.user?.id, 'rule_updated', `Updated prop firm rule ID ${id}`);
    res.json(rule);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update rule' });
  }
});

// DELETE /api/admin/rules/:id - Delete a prop firm rule
router.delete('/rules/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const rule = await db.deleteRule(id);
    await db.logAction(req.user?.id, 'rule_deleted', `Deleted prop firm rule ID ${id}`);
    res.json({ success: true, rule });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete rule' });
  }
});

module.exports = router;
