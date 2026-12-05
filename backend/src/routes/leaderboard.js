// leaderboard.js - Community leaderboard & shared setups
const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { authenticateToken } = require('./auth');

router.use(authenticateToken);

// GET /api/leaderboard - Top traders ranking
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const users = await db.getLeaderboard(limit);
    res.json({ users });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leaderboard', details: error.message });
  }
});

// POST /api/badges/earn - Earn achievement badges
router.post('/badges/earn', async (req, res) => {
  try {
    const { badgeName } = req.body;
    if (!badgeName) {
      return res.status(400).json({ error: 'badgeName is required' });
    }
    const result = await db.awardBadge(req.user.id, badgeName);
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(500).json({ error: 'Failed to earn badge', details: error.message });
  }
});

// GET /api/badges - Get user's earned badges
router.get('/badges', async (req, res) => {
  try {
    const badges = await db.getBadges(req.user.id);
    res.json({ badges });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch badges', details: error.message });
  }
});

// POST /api/shared-setups - Share a trade setup (opt-in)
router.post('/shared-setups', async (req, res) => {
  try {
    const { journalId, symbol, position, pnl, notes } = req.body;
    const result = await db.createSharedSetup({
      userId: req.user.id,
      journalId,
      symbol,
      position,
      pnl: parseFloat(pnl) || 0,
      notes: notes || ''
    });
    res.status(201).json({ success: true, setup: result });
  } catch (error) {
    res.status(500).json({ error: 'Failed to share setup', details: error.message });
  }
});

// GET /api/shared-setups - Get shared setups
router.get('/shared-setups', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const setups = await db.getSharedSetups(limit);
    res.json({ setups });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch shared setups', details: error.message });
  }
});

// GET /api/shared-setups/user - Get user's own shared setups
router.get('/shared-setups/user', async (req, res) => {
  try {
    const setups = await db.getUserSharedSetups(req.user.id);
    res.json({ setups });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user shared setups', details: error.message });
  }
});

module.exports = router;
