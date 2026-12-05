// tiers.js - Gamification tier calculation, badge evaluation, and streak penalties
const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { authenticateToken } = require('./auth');

// Tier definition hierarchy
const TIERS = [
  { level: 0, name: 'Novice Hunter', minPoints: 0, badge: '🥉 Bronze', perks: 'Basic Journaling' },
  { level: 1, name: 'Apprentice Hunter', minPoints: 500, badge: '🥈 Silver', perks: 'Weekly AI Coach' },
  { level: 2, name: 'Disciplined Hunter', minPoints: 1500, badge: '🥇 Gold', perks: 'Detailed Emotion Analytics' },
  { level: 3, name: 'Master Hunter', minPoints: 3000, badge: '💎 Diamond', perks: 'Community Badge & Mentorship' },
  { level: 4, name: 'Apex Hunter', minPoints: 5000, badge: '👑 Apex Crown', perks: 'Unlimited VIP Insights' }
];

// GET /api/tiers/:userId - Calculate points, assign badges, return tier progress
router.get('/:userId', authenticateToken, async (req, res) => {
  try {
    const userId = req.params.userId;
    const user = await db.findUserById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const journals = await db.getJournals(userId);

    // Points scoring rules:
    // +10 points per journal logged
    // +5 bonus points if both entry and exit screenshots are uploaded
    // +5 bonus points if notes are over 50 characters
    // -15 penalty if inactive for more than 7 days
    let rawPoints = 0;
    let screenshotBonus = 0;

    for (const j of journals) {
      rawPoints += 10;
      if (j.screenshots && j.screenshots.length >= 2) screenshotBonus += 5;
      if (j.notes && j.notes.length >= 50) rawPoints += 5;
    }

    // Streak and inactivity calculation
    let penalty = 0;
    if (journals.length > 0) {
      const latestJournalDate = new Date(journals[0].created_at);
      const daysSinceLastTrade = (Date.now() - latestJournalDate.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceLastTrade > 7) {
        penalty = Math.floor((daysSinceLastTrade - 7) * 2);
      }
    }

    const totalPoints = Math.max(0, rawPoints + screenshotBonus - penalty);

    // Determine tier based on points
    let currentTier = TIERS[0];
    let nextTier = TIERS[1];

    for (let i = TIERS.length - 1; i >= 0; i--) {
      if (totalPoints >= TIERS[i].minPoints) {
        currentTier = TIERS[i];
        nextTier = TIERS[i + 1] || null;
        break;
      }
    }

    // Sync user tier with database
    if (user.tier !== currentTier.level) {
      await db.updateUser(userId, { tier: currentTier.level });
    }

    // Calculate progress percentage to next tier
    let progressPercent = 100;
    let pointsNeeded = 0;
    if (nextTier) {
      const tierRange = nextTier.minPoints - currentTier.minPoints;
      const progressInTier = totalPoints - currentTier.minPoints;
      progressPercent = Math.min(100, Math.floor((progressInTier / tierRange) * 100));
      pointsNeeded = nextTier.minPoints - totalPoints;
    }

    res.json({
      user_id: userId,
      current_tier: currentTier,
      next_tier: nextTier,
      points: {
        total: totalPoints,
        base_journal_points: rawPoints,
        screenshot_bonus: screenshotBonus,
        inactivity_penalty: penalty
      },
      progress: {
        percentage: progressPercent,
        points_to_next_tier: pointsNeeded
      },
      stats: {
        total_journals: journals.length,
        subscription_status: user.subscription_status
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to calculate tier', details: error.message });
  }
});

module.exports = router;
module.exports.TIERS = TIERS;
