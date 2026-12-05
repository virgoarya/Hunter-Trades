// share.js - Public read-only view of a shared journal setup by token
const express = require('express');
const router = express.Router();
const { db } = require('../db');

// GET /api/share/:token - Public, no auth, returns one shared setup or 404
router.get('/:token', async (req, res) => {
  try {
    const setup = await db.getSharedSetupByToken(req.params.token);
    if (!setup) {
      return res.status(404).json({ error: 'Share link not found' });
    }
    res.json({
      id: setup.id,
      symbol: setup.symbol,
      position: setup.position,
      pnl: setup.pnl,
      notes: setup.notes,
      result: setup.result,
      sharedAt: setup.shared_at,
      author: {
        discord_id: setup.discord_id,
        tier: setup.tier
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load shared setup', details: error.message });
  }
});

module.exports = router;