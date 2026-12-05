// aiReview.js - AI Coach analysis, feedback generation, and caching
const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { authenticateToken } = require('./auth');

// POST /api/ai/review/:journalId - Request AI Coach analysis for a trade entry
router.post('/review/:journalId', authenticateToken, async (req, res) => {
  try {
    const journalId = req.params.journalId;
    const journal = await db.getJournalById(journalId, req.user.id);

    if (!journal) {
      return res.status(404).json({ error: 'Journal not found or access denied' });
    }

    // Check existing cached review
    const existingReview = await db.getAiReviewByJournalId(journalId);
    if (existingReview && req.query.force !== 'true') {
      return res.json({
        cached: true,
        review: existingReview
      });
    }

    // Subscription check and weekly quota (rolling 7 days)
    const user = await db.findUserById(req.user.id);
    const isSubscribed = user && user.subscription_status === 'active';
    if (!isSubscribed) {
      const env = await db.getEnvConfig();
      const limit = parseInt(env.AI_COACH_FREE_LIMIT_WEEKLY || '1', 10);
      const sinceIso = new Date(Date.now() - 7 * 86400000).toISOString();
      let used = 0;
      if (process.env.DEMO_MODE !== 'true' && typeof db.countAiReviewsForUserSince === 'function') {
        used = await db.countAiReviewsForUserSince(req.user.id, sinceIso);
      } else if (typeof db.countAiReviewsForUserSince === 'function') {
        // DEMO_MODE: count still enforced via available store method
        used = await db.countAiReviewsForUserSince(req.user.id, sinceIso);
      }
      if (used >= limit) {
        return res.status(429).json({ error: 'Weekly AI review limit reached', code: 'AI_WEEKLY_LIMIT', limit, used });
      }
    }
    // Generate analytical AI Coach feedback based on trade telemetry
    const pnl = parseFloat(journal.pnl) || 0;
    const emotion = journal.emotion || 'Neutral';
    const hasScreenshots = journal.screenshots && journal.screenshots.length > 0;

    // Risk Management metrics
    const riskPct = parseFloat(journal.risk_pct) || 0;
    const stopLoss = parseFloat(journal.stop_loss) || 0;
    const takeProfit = parseFloat(journal.take_profit) || 0;
    const positionSize = parseFloat(journal.position_size) || 0;
    const breachDetected = journal.breach_detected;
    const projectedPnL = parseFloat(journal.projected_pnl) || 0;

    let score = 75;
    let feedbackPoints = [];
    const riskAlerts = [];

    // Risk Management Analysis
    if (riskPct > 2.0) {
      riskAlerts.push(`⚠️ HIGH RISK: ${riskPct}% risk exceeds recommended max (2%). Consider reducing position size.`);
      score -= 10;
    } else if (riskPct > 1.0 && riskPct <= 2.0) {
      feedbackPoints.push(`Moderate risk (${riskPct}%). Standard for experienced traders.`);
    } else if (riskPct <= 1.0) {
      feedbackPoints.push(`Conservative risk (${riskPct}%). Excellent for capital preservation.`);
      score += 5;
    }

    if (stopLoss > 0 && takeProfit > 0 && positionSize > 0) {
      const rr = positionSize * (takeProfit - stopLoss) / (positionSize * Math.abs(stopLoss - 0));
      if (rr < 1.5) {
        riskAlerts.push(`⚠️ Unfavorable Risk/Reward ratio. Recommend setting SL/TP ratio of at least 1:2.`);
        score -= 8;
      } else if (rr >= 1.5 && rr < 2) {
        feedbackPoints.push(`Risk/Reward ratio acceptable (${rr.toFixed(2)}:1). Consider aiming for 2:1+.`);
      } else if (rr >= 2) {
        score += 5;
        feedbackPoints.push(`Excellent Risk/Reward ratio (${rr.toFixed(2)}:1). Your setup aligns with optimal risk management.`);
      }
    }

    if (breachDetected) {
      riskAlerts.push('🚨 BREACH DETECTED: This trade may violate Prop Firm rules (daily loss or total drawdown). Review before executing.');
      score -= 20;
    }

    // Performance & Psychology scoring
    if (pnl > 0) {
      score += 10;
      feedbackPoints.push(`Profitable execution (+${pnl}). Good discipline following your plan.`);
    } else if (pnl < 0) {
      score -= 5;
      feedbackPoints.push(`Trade resulted in a drawdown (${pnl}). Ensure stop-loss was placed before entering.`);
    }

    if (['Greedy', 'FOMO', 'Revenge', 'Anxious', 'Fear'].includes(emotion)) {
      score -= 15;
      feedbackPoints.push(`Emotional trigger detected: "${emotion}". High risk of overtrading. Recommend taking a 30-minute break after this trade.`);
    } else if (['Confident', 'Calm', 'Disciplined'].includes(emotion)) {
      score += 10;
      feedbackPoints.push(`Healthy psychological state: "${emotion}". Emotional composure directly correlates with sustainable edge.`);
    }

    if (hasScreenshots) {
      score += 5;
      feedbackPoints.push('Chart screenshots provided. Visual before-and-after tracking helps identify technical patterns.');
    } else {
      feedbackPoints.push('Tip: Upload both entry and exit screenshots to earn bonus tier points and visual setup analysis.');
    }

    score = Math.max(30, Math.min(98, score));

    // Build review text with structured sections
    const reviewText = [
      `[AI Coach Review]`,
      `=== Trade Summary ===`,
      `Symbol: ${journal.symbol} | Position: ${journal.position} | PnL: ${pnl}`,
      `Entry: ${journal.entry_time} | Exit: ${journal.exit_time || 'pending'}`,
      ``,
      `=== Risk Management ===`,
      `Risk %: ${riskPct}% | SL: ${stopLoss} | TP: ${takeProfit} | Size: ${positionSize}`,
      `Projected PnL: ${projectedPnL} | Breach Detected: ${breachDetected ? 'YES ⚠️' : 'No ✅'}`,
      ...(riskAlerts.length > 0 ? [``, `Risk Alerts:`, ...riskAlerts] : []),
      ``,
      `=== Psychological State ===`,
      `Emotion: ${emotion}`,
      ``,
      `=== Feedback ===`,
      `Score: ${score}/100`,
      ``,
      ...feedbackPoints.map(p => `• ${p}`),
      ``,
      `Recommendation: Always protect capital first, execute according to your trading checklist, and record your emotional shifts.`
    ].join('\n');

    // Record AI review usage
    if (!isSubscribed) {
      await db.recordAiReviewUsed(req.user.id);
    }

    // Save review to database
    const savedReview = await db.createAiReview({
      journal_id: journalId,
      review_text: reviewText,
      score
    });

    res.status(201).json({
      cached: false,
      user_subscription: isSubscribed ? 'active (unlimited)' : 'free (weekly tier)',
      review: savedReview
    });
  } catch (error) {
    res.status(500).json({ error: 'AI Review processing failed', details: error.message });
  }
});

// GET /api/ai/review/:journalId - Fetch review for journal
router.get('/review/:journalId', authenticateToken, async (req, res) => {
  try {
    const review = await db.getAiReviewByJournalId(req.params.journalId);
    if (!review) {
      return res.status(404).json({ error: 'No AI review found for this journal entry' });
    }
    res.json(review);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch AI review', details: error.message });
  }
});

module.exports = router;
