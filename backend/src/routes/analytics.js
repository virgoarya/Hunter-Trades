// analytics.js - Performance insights for traders
const express = require('express');
const router = express.Router();

function escapeCsv(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
const { db } = require('../db');
const { authenticateToken } = require('./auth');

router.use(authenticateToken);

// GET /api/analytics/overview - Overall performance stats
router.get('/overview', async (req, res) => {
  try {
    const stats = await db.queryUserStats(req.user.id);

    const summary = {
      total_trades: parseInt(stats.total_trades || 0),
      winning_trades: parseInt(stats.winning_trades || 0),
      losing_trades: parseInt(stats.losing_trades || 0),
      total_pnl: parseFloat(stats.total_pnl || 0).toFixed(2),
      avg_pnl: parseFloat(stats.avg_pnl || 0).toFixed(2),
      best_trade: parseFloat(stats.best_trade || 0).toFixed(2),
      worst_trade: parseFloat(stats.worst_trade || 0).toFixed(2),
      win_rate: stats.total_trades > 0
        ? ((parseInt(stats.winning_trades) / parseInt(stats.total_trades)) * 100).toFixed(2) + '%'
        : '0%'
    };

    res.json({ summary });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch analytics', details: error.message });
  }
});

// GET /api/analytics/summary - Overall performance stats (legacy alias)
router.get('/summary', async (req, res) => {
  try {
    const stats = await db.queryUserStats(req.user.id);

    const response = {
      summary: {
        total_trades: parseInt(stats.total_trades || 0),
        winning_trades: parseInt(stats.winning_trades || 0),
        losing_trades: parseInt(stats.losing_trades || 0),
        total_pnl: parseFloat(stats.total_pnl || 0).toFixed(2),
        avg_pnl: parseFloat(stats.avg_pnl || 0).toFixed(2),
        best_trade: parseFloat(stats.best_trade || 0).toFixed(2),
        worst_trade: parseFloat(stats.worst_trade || 0).toFixed(2),
        win_rate: stats.total_trades > 0
          ? ((parseInt(stats.winning_trades) / parseInt(stats.total_trades)) * 100).toFixed(2) + '%'
          : '0%'
      }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch analytics', details: error.message });
  }
});

// GET /api/analytics/emotions - Impact of emotions on PnL
router.get('/emotions', async (req, res) => {
  try {
    const userId = req.user.id;
    const emotionStats = await db.queryUserEmotionStats(userId);

    res.json(emotionStats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch emotion analytics', details: error.message });
  }
});

// GET /api/analytics/detailed - Fetch detailed analytics data for UI consumption
router.get('/detailed', async (req, res) => {
  try {
    const userId = req.user.id;
    const range = req.query.range || '30';
    const analytics = await db.getDetailedAnalytics(userId, range);
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch detailed analytics', details: error.message });
  }
});

// GET /api/analytics/sessions - Entry session heatmap data by market
router.get('/sessions', async (req, res) => {
  try {
    const range = parseInt(req.query.range, 10) || 30;
    const rows = await db.getSessionHeatmap(req.user.id, range);
    res.json({ range, rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch session analytics', details: error.message });
  }
});

// GET /api/analytics/wave-score/:journalId - Get WaveScore for a journal
router.get('/wave-score/:journalId', async (req, res) => {
  try {
    const journal = await db.getJournalById(req.params.journalId, req.user.id);
    if (!journal) {
      return res.status(404).json({ error: 'Journal not found' });
    }
    const waveScore = await db.getWaveScore(journal);
    res.json({ journalId: journal.id, waveScore });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch WaveScore', details: error.message });
  }
});

// GET /api/analytics/export - Export analytics data as CSV
router.get('/export', async (req, res) => {
  try {
    const userId = req.user.id;
    const range = req.query.range || '30'; // default 30 days
    const analytics = await db.getDetailedAnalytics(userId, range);

    // Generate CSV content
    const headers = [
      'Date',
      'Total Trades',
      'Winning Trades',
      'Losing Trades',
      'Daily PnL',
      'Cumulative PnL',
      'Win Rate (%)',
      'Total PnL'
    ];

    // Build per-day rows: date, trades, wins, losses, daily_pnl, cumulative_pnl
    const dateToBal = new Map(analytics.balance.map(r => [r.date, Number(r.cum_pnl)]));
    let csv = headers.join(',') + '\n';
    for (const trade of analytics.trades) {
      const cum = dateToBal.get(trade.date);
      csv += [
        trade.date,
        trade.total_trades,
        trade.wins,
        trade.losses,
        trade.daily_pnl,
        cum ?? '',
        analytics.win_rate,
        analytics.total_pnl
      ].map(escapeCsv).join(',') + '\n';
    }

    csv += [
      'TOTAL',
      analytics.total_trades,
      analytics.trades.reduce((s, r) => s + r.wins, 0),
      analytics.trades.reduce((s, r) => s + (r.total_trades - r.wins), 0),
      '',
      analytics.balance.length > 0 ? analytics.balance[analytics.balance.length - 1].cum_pnl : '',
      analytics.win_rate,
      analytics.total_pnl
    ].map(escapeCsv).join(',') + '\n';

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="huntertrades_analytics_${new Date().toISOString().slice(0, 10)}.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: 'Failed to export analytics', details: error.message });
  }
});


// GET /api/analytics/metrics - Comprehensive performance metrics
router.get('/metrics', async (req, res) => {
  try {
    const metrics = await db.getAnalyticsMetrics(req.user.id, req.query.range || '30');
    res.json(metrics);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch metrics', details: error.message });
  }
});

// GET /api/analytics/insights/status - Reveal quota for current week
router.get('/insights/status', async (req, res) => {
  try {
    const user = await db.findUserById(req.user.id);
    const weekStart = currentWeekStart();
    const used = await db.getInsightRevealStatus(req.user.id, weekStart);
    const unlimited = user && user.subscription_status === 'active';
    res.json({ week_start: weekStart, used, limit: unlimited ? null : 3, unlimited });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch insight status', details: error.message });
  }
});

// POST /api/analytics/insights/reveal - Reveal one insight (3/week free, unlimited Pro)
router.post('/insights/reveal', async (req, res) => {
  try {
    const user = await db.findUserById(req.user.id);
    const unlimited = user && user.subscription_status === 'active';
    const weekStart = currentWeekStart();

    if (!unlimited) {
      const used = await db.getInsightRevealStatus(req.user.id, weekStart);
      if (used >= 3) {
        return res.status(429).json({
          error: 'Insight reveal limit reached',
          code: 'INSIGHT_LIMIT',
          limit: 3,
          used
        });
      }
      await db.recordInsightReveal(req.user.id, weekStart, used);
    } else {
      await db.recordInsightReveal(req.user.id, weekStart, Date.now());
    }

    res.json({ revealed: true, week_start: weekStart, unlimited });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reveal insight', details: error.message });
  }
});

function currentWeekStart() {
  const d = new Date();
  const day = d.getDay();
  const diff = (day + 6) % 7;
  d.setDate(d.getDate() - diff);
  return d.toISOString().slice(0, 10);
}

module.exports = router;
