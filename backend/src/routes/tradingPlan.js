const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { authenticateToken } = require('../routes/auth');

// Default rule template
const DEFAULT_RULES = [
  { id: 'trend', label: 'Trend direction identified', required: true },
  { id: 'level', label: 'Key level confirmed', required: true },
  { id: 'entry', label: 'Entry trigger met', required: true },
  { id: 'rr', label: 'Risk/Reward ratio >= 1:2', required: true },
  { id: 'news', label: 'Not trading during major news', required: false },
];

// GET /api/trading-plans/rules - Get rule checklist
router.get('/rules', authenticateToken, async (req, res) => {
  try {
    const user = await db.findUserById(req.user.id);
    if (user.subscription_status !== 'active') {
      return res.status(403).json({ error: 'Active subscription required' });
    }
    res.json({ rules: DEFAULT_RULES });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/trading-plans/validate - Validate checklist
router.post('/validate', authenticateToken, async (req, res) => {
  try {
    const { rules } = req.body;
    if (!rules || !Array.isArray(rules)) {
      return res.status(400).json({ error: 'Checklist required' });
    }
    const isValid = rules.filter(r => r.required !== false).every(r => r.checked === true);
    res.json({ valid: isValid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/trading-plans - Create trading plan
router.post('/', authenticateToken, async (req, res) => {
  try {
    const user = await db.findUserById(req.user.id);
    if (user.tier < 1) {
      return res.status(403).json({ error: 'Pro or Essential tier required' });
    }
    const { rules } = req.body;
    const id = require('crypto').randomUUID();
    const result = await db.query(
      `INSERT INTO trading_plans (id, user_id, rules, is_approved)
       VALUES ($1, $2, $3, false) RETURNING *`,
      [id, req.user.id, JSON.stringify(rules || [])]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/trading-plans - List user's plans
router.get('/', authenticateToken, async (req, res) => {
  try {
    const rows = await db.query(
      'SELECT * FROM trading_plans WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(rows.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/trading-plans/:id/approve - Approve plan
router.put('/:id/approve', authenticateToken, async (req, res) => {
  try {
    const res_ = await db.query(
      'UPDATE trading_plans SET is_approved = true, updated_at = now() WHERE id = $1 AND user_id = $2 RETURNING *',
      [req.params.id, req.user.id]
    );
    if (!res_.rows[0]) return res.status(404).json({ error: 'Plan not found' });
    res.json(res_.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
  });

// DELETE /api/trading-plans/:id - Delete trading plan
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const res_ = await db.query(
      'DELETE FROM trading_plans WHERE id = $1 AND user_id = $2 RETURNING *',
      [req.params.id, req.user.id]
    );
    if (!res_.rows[0]) return res.status(404).json({ error: 'Plan not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

 module.exports = router;
