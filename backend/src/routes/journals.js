/// journals.js - CRUD operations for trade journals with screenshot attachments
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

// Apply authentication middleware to all journal routes
router.use(authenticateToken);

// GET /api/journals - List all journal entries for the authenticated user
router.get('/', async (req, res) => {
  try {
    const journals = await db.getJournals(req.user.id);
    res.json(journals);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch journals', details: error.message });
  }
});

// --- Accounts CRUD ---
// GET /api/journals/accounts - List user's accounts
router.get('/accounts', async (req, res) => {
  try {
    const accounts = await db.getUserAccounts(req.user.id);
    res.json(accounts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch accounts', details: error.message });
  }
});

// POST /api/journals/accounts - Create a new account
router.post('/accounts', async (req, res) => {
  try {
    const { name, account_id, account_type, balance, currency = 'USD' } = req.body;
    if (!account_id) return res.status(400).json({ error: 'account_id is required' });
    const account = await db.createAccount({
      user_id: req.user.id,
      name: name || 'Account',
      account_id,
      account_type: account_type || 'live',
      balance: balance || 0,
      currency
    });
    res.status(201).json(account);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create account', details: error.message });
  }
});

// PUT /api/journals/accounts/:id - Update an account
router.put('/accounts/:id', async (req, res) => {
  try {
    const account = await db.updateAccount(req.params.id, req.user.id, req.body);
    if (!account) return res.status(404).json({ error: 'Account not found' });
    res.json(account);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update account', details: error.message });
  }
});

// DELETE /api/journals/accounts/:id - Delete an account
router.delete('/accounts/:id', async (req, res) => {
  try {
    const deleted = await db.deleteAccount(req.params.id, req.user.id);
    if (!deleted) return res.status(404).json({ error: 'Account not found' });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete account', details: error.message });
  }
});

// GET /api/journals/export?range=30 - Export user's journals as CSV (before /:id)
router.get('/export', async (req, res) => {
  try {
    const range = parseInt(req.query.range, 10);
    const journals = await db.exportJournals(req.user.id, range);

    const headers = ['date', 'symbol', 'position', 'entry_time', 'pnl', 'emotion', 'notes'];
    const rows = journals.map((j) => [
      new Date(j.entry_time).toISOString().slice(0, 10),
      j.symbol,
      j.position,
      new Date(j.entry_time).toISOString(),
      j.pnl,
      j.emotion,
      j.notes
    ]);

    const lines = [headers.join(',')];
    for (const row of rows) {
      lines.push(row.map((cell) => {
        const s = cell === null || cell === undefined ? '' : String(cell);
        if (s.includes(',') || s.includes('"') || s.includes('\n')) {
          return '"' + s.replace(/"/g, '""') + '"';
        }
        return s;
      }).join(','));
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="huntertrades_journals_${new Date().toISOString().slice(0, 10)}.csv"`);
    res.send(lines.join('\n') + '\n');
  } catch (error) {
    res.status(500).json({ error: 'Failed to export journals', details: error.message });
  }
});

// GET /api/journals/:id - Get single journal details

router.get('/daily', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT date, mood, plan, risk_appetite, notes, created_at
       FROM daily_journals
       WHERE user_id = $1
       ORDER BY date DESC`,
      [req.user.id]
    );
    res.json({ daily: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch daily journals', details: error.message });
  }
});

// POST /api/journals/daily - Create daily journal entry
router.post('/daily', async (req, res) => {
  try {
    const { date, mood, plan, risk_appetite, notes } = req.body;
    const journal = await db.createDailyJournal({
      user_id: req.user.id,
      date: date || new Date().toISOString().slice(0, 10),
      mood,
      plan,
      risk_appetite,
      notes
    });
    res.json({ success: true, journal });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create daily journal', details: error.message });
  }
});

module.exports = router;
// POST /api/journals/import - CSV import (MT4/MT5/cTrader umum) + dedupe external_id
router.post('/import', async (req, res) => {
  try {
    const { entries } = req.body;
    if (!Array.isArray(entries)) {
      return res.status(400).json({ error: 'entries array required' });
    }
    const imported = [];
    const skipped = [];
    for (const entry of entries) {
      if (!entry.symbol || !entry.position) continue;
      const externalId = entry.external_id || `${entry.symbol}|${entry.entry_time}|${entry.exit_time}|${entry.pnl}`;
      const dup = await db.findJournalImport(req.user.id, externalId);
      if (dup) { skipped.push(externalId); continue; }
      const journal = await db.createJournal({
        user_id: req.user.id,
        symbol: entry.symbol,
        position: entry.position,
        entry_time: entry.entry_time,
        exit_time: entry.exit_time,
        pnl: entry.pnl || 0,
        emotion: entry.emotion || 'Neutral',
        notes: entry.notes || ''
      });
      await db.recordJournalImport(req.user.id, externalId);
      imported.push(journal.id);
    }
    res.json({ success: true, imported, skipped: skipped.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to import journals', details: error.message });
  }
});

// (GET /api/journals/:id moved to end of file to avoid route shadowing)

// POST /api/journals - Create a new trade journal entry
router.post('/', async (req, res) => {
  const {
    symbol, position, entry_time, exit_time, pnl, emotion, notes, tags, template_id, account,
    stop_loss, take_profit, risk_pct, position_size,
    account_balance_at_trade, entry_price,
    screenshots
  } = req.body;

  if (!symbol || !position) {
    return res.status(400).json({ error: 'symbol and position (LONG/SHORT) are required' });
  }

  const validPositions = ['LONG', 'SHORT'];
  if (!validPositions.includes(position.toUpperCase())) {
    return res.status(400).json({ error: 'position must be LONG or SHORT' });
  }

  try {
    // Calculate projected PnL
    let projectedPnL = 0;
    if (position_size && entry_price && take_profit) {
      projectedPnL = Number(position_size) * (Number(take_profit) - Number(entry_price));
    }

    // Check for prop firm breaches before creating journal
    const breachCheck = await db.checkBreach(req.user.id, {
      account_balance_at_trade: Number(account_balance_at_trade) || 10000,
      entry_price: Number(entry_price) || 0,
      stop_loss: Number(stop_loss) || 0,
      take_profit: Number(take_profit) || 0,
      position_size: Number(position_size) || 0,
      projected_pnl: projectedPnL
    });

    const journal = await db.createJournal({
      user_id: req.user.id,
      symbol,
      position,
      entry_time: entry_time || new Date().toISOString(),
      exit_time: exit_time || null,
      pnl: pnl !== undefined ? pnl : 0,
      emotion: emotion || 'Neutral',
      notes: notes || '',
      tags,
      template_id,
      account,
      stop_loss: stop_loss || 0,
      take_profit: take_profit || 0,
      risk_pct: risk_pct || 0,
      position_size: position_size || 0,
      account_balance_at_trade: account_balance_at_trade || 10000,
      projected_pnl: projectedPnL,
      breach_detected: breachCheck.breach_detected,
      account_id: req.body.account_id || null
    });

    // Attach screenshots if provided in payload
    const attachedScreenshots = [];
    if (Array.isArray(screenshots)) {
      for (const item of screenshots) {
        if (item.type && item.url) {
          const s = await db.addScreenshot({
            journal_id: journal.id,
            type: item.type,
            url: item.url
          });
          attachedScreenshots.push(s);
        }
      }
    }

    // Award tier points for consistent journaling (+10 points per journal)
    const user = await db.findUserById(req.user.id);
    if (user) {
      const newTier = Math.min(5, Math.floor((user.tier || 0) + 1));
      await db.updateUser(user.id, { tier: newTier });
    }

    // Evaluate alert rules on journal close (dedupe inside evaluateAlerts)
    const firedAlerts = await db.evaluateAlerts(req.user.id, journal);

    res.status(201).json({
      ...journal,
      alerts: firedAlerts,
      screenshots: attachedScreenshots,
      breach_check: breachCheck,
      message: 'Journal entry created and tier points updated'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create journal entry', details: error.message });
  }
});

// PUT /api/journals/:id - Update an existing journal entry
router.put('/:id', async (req, res) => {
  const {
    symbol, position, entry_time, exit_time, pnl, emotion, notes, tags, template_id, account,
    stop_loss, take_profit, risk_pct, position_size,
    account_balance_at_trade, entry_price, breach_detected
  } = req.body;

  try {
    const existing = await db.getJournalById(req.params.id, req.user.id);
    if (!existing) {
      return res.status(404).json({ error: 'Journal entry not found or unauthorized' });
    }

    // Recalculate projected PnL if position_size or take_profit changed
    let projectedPnL = existing.projected_pnl;
    if (position_size !== undefined || take_profit !== undefined || entry_price !== undefined) {
      const posSize = Number(position_size) || Number(existing.position_size) || 0;
      const tp = Number(take_profit) || Number(existing.take_profit) || 0;
      const entry = Number(existing.entry_price) || 0;
      projectedPnL = posSize * (tp - entry);
    }

    const updates = {};
    if (symbol !== undefined) updates.symbol = symbol;
    if (position !== undefined) {
      if (!['LONG', 'SHORT'].includes(position.toUpperCase())) {
        return res.status(400).json({ error: 'position must be LONG or SHORT' });
      }
      updates.position = position.toUpperCase();
    }
    if (entry_time !== undefined) updates.entry_time = entry_time;
    if (exit_time !== undefined) updates.exit_time = exit_time;
    if (pnl !== undefined) updates.pnl = parseFloat(pnl);
    if (emotion !== undefined) updates.emotion = emotion;
    if (notes !== undefined) updates.notes = notes;
    if (tags !== undefined) updates.tags = JSON.stringify(tags);
    if (template_id !== undefined) updates.template_id = template_id;
    if (account !== undefined) updates.account = account;
    // Risk management fields
    if (stop_loss !== undefined) updates.stop_loss = parseFloat(stop_loss);
    if (take_profit !== undefined) updates.take_profit = parseFloat(take_profit);
    if (risk_pct !== undefined) updates.risk_pct = parseFloat(risk_pct);
    if (position_size !== undefined) updates.position_size = parseFloat(position_size);
    if (account_balance_at_trade !== undefined) updates.account_balance_at_trade = parseFloat(account_balance_at_trade);
    if (breach_detected !== undefined) updates.breach_detected = breach_detected;
    // Set calculated projected PnL
    updates.projected_pnl = projectedPnL;

    const updated = await db.updateJournal(req.params.id, req.user.id, updates);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update journal', details: error.message });
  }
});

// DELETE /api/journals/:id - Delete journal entry
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await db.deleteJournal(req.params.id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Journal not found or unauthorized' });
    }
    res.json({ success: true, message: 'Journal entry deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete journal', details: error.message });
  }
});

// GET /api/journals/breaches - List journals with breach warnings
router.get('/breaches', async (req, res) => {
  try {
    const journals = await db.getJournalsWithBreachCheck(req.user.id);
    const breaches = journals.filter(j => j.breach_detected);
    res.json({
      breaches,
      total_breaches: breaches.length,
      total_trades: journals.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch breach journals', details: error.message });
  }
});

// POST /api/journals/validate - Pre-trade rule validation
router.post('/validate', async (req, res) => {
  const {
    symbol, position, stop_loss, take_profit, risk_pct,
    position_size, account_balance_at_trade, entry_price
  } = req.body;

  if (!symbol || !position) {
    return res.status(400).json({ error: 'symbol and position are required' });
  }

  const validPositions = ['LONG', 'SHORT'];
  if (!validPositions.includes(position.toUpperCase())) {
    return res.status(400).json({ error: 'position must be LONG or SHORT' });
  }

  try {
    const validation = await db.checkBreach(req.user.id, {
      account_balance_at_trade: Number(account_balance_at_trade) || 10000,
      entry_price: Number(entry_price) || 0,
      stop_loss: Number(stop_loss) || 0,
      take_profit: Number(take_profit) || 0,
      position_size: Number(position_size) || 0,
      projected_pnl: position_size && entry_price && take_profit
        ? Number(position_size) * (Number(take_profit) - Number(entry_price))
        : 0
    });

    res.json({
      valid: !validation.breach_detected,
      can_trade: !validation.breach_detected,
      warnings: validation
    });
  } catch (error) {
    res.status(500).json({ error: 'Validation failed', details: error.message });
  }
});

// GET /api/rules/:userId - Get active consistency rules for a user
router.get('/rules/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    const rules = await db.getActiveRules();
    const progress = await db.getUserProgress(userId);

    const rulesWithProgress = rules.map(r => {
      const progressVal = parseFloat(progress.current_loss || 0);
      return {
        ...r,
        current_value: progressVal,
        percentage_used: r.limit_value > 0 ? Math.min(100, (progressVal / r.limit_value) * 100) : 0,
        is_breached: (progressVal >= r.limit_value)
      };
    });

    res.json({
      rules: rulesWithProgress,
      user_progress: progress
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch rules', details: error.message });
  }
});

// POST /api/rules/validate - Validate trade against all active consistency rules
router.post('/rules/validate', async (req, res) => {
  const {
    symbol, position, stop_loss, take_profit, risk_pct,
    position_size, account_balance_at_trade, entry_price, risk
  } = req.body;

  if (!symbol || !position) {
    return res.status(400).json({ error: 'symbol and position are required' });
  }

  const validPositions = ['LONG', 'SHORT'];
  if (!validPositions.includes(position.toUpperCase())) {
    return res.status(400).json({ error: 'position must be LONG or SHORT' });
  }

  try {
    const validation = await db.validateConsistencyRules(req.user.id, {
      risk: Number(risk) || (Number(position_size) * Number((stop_loss - take_profit) / position_size))
    });

    res.json({
      valid: validation.valid,
      violations: validation.violations,
      can_trade: validation.valid
    });
  } catch (error) {
    res.status(500).json({ error: 'Validation failed', details: error.message });
  }
});

// POST /api/rules/progress - Update user's daily progress after trade close
router.post('/rules/progress', async (req, res) => {
  try {
    const { pnl, risk, drawdown } = req.body;
    const today = new Date().toISOString().slice(0, 10);
    const userId = req.user.id;

    let currentLoss = parseFloat(pnl) || 0;

    await db.updateUserProgress(userId, today, currentLoss);

    res.json({
      success: true,
      message: 'Progress updated',
      user_progress: await db.getUserProgress(userId)
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update progress', details: error.message });
  }
});

// GET /api/funding/status - Get current funding stage
router.get('/funding/status', async (req, res) => {
  try {
    const status = await db.getFundingStatus(req.user.id);
    const current = await db.getActiveFunding(req.user.id);

    res.json({
      ...status,
      current_stage: current?.phase || 'evaluation',
      target_reached: status.is_funded,
      progress_pct: status.is_funded ? 100 : Math.min(100, (status.current_pct / status.target_pct) * 100)
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch funding status', details: error.message });
  }
});

// POST /api/funding/advance - Attempt to advance funding phase
router.post('/funding/advance', async (req, res) => {
  try {
    const { phase, target_pct } = req.body;

    if (!phase || !target_pct) {
      return res.status(400).json({ error: 'phase and target_pct are required' });
    }

    const validPhases = ['evaluation', 'verification', 'funded'];
    if (!validPhases.includes(phase)) {
      return res.status(400).json({ error: `phase must be one of: ${validPhases.join(', ')}` });
    }

    const result = await db.advanceFundingPhase(req.user.id, phase, target_pct);
    res.json({
      success: true,
      message: `Funding phase advanced to ${phase}`,
      result
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to advance funding phase', details: error.message });
  }
});

// POST /api/funding/progress - Update funding progress with a trade
router.post('/funding/progress', async (req, res) => {
  try {
    const { pnl, risk, drawdown } = req.body;
    const today = new Date().toISOString().slice(0, 10);
    const userId = req.user.id;

    let currentLoss = parseFloat(pnl) || 0;

    await db.updateUserProgress(userId, today, currentLoss);

    // Update funding progress
    const target_pct = parseFloat(req.body.target_pct) || 10.00;
    const result = await db.updateFundingProgress(userId, pnl || 0, req.body.start_balance || 0);

    res.json({
      success: true,
      message: 'Funding progress updated',
      funding: result
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update funding progress', details: error.message });
  }
});

// POST /api/funding/offer - Set a new funding offer for the user
router.post('/funding/offer', async (req, res) => {
  try {
    const { phase, target_pct, start_balance } = req.body;

    if (!phase || !target_pct) {
      return res.status(400).json({ error: 'phase and target_pct are required' });
    }

    const result = await db.generateFundingOffer(req.user.id, target_pct, phase);
    res.json({
      success: true,
      message: `Funding offer set for ${phase} phase. Target: ${target_pct}%`,
      result
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to set funding offer', details: error.message });
  }
});

// GET /api/journals/:id - Get single journal details (must be last: static routes above)
router.get('/:id', async (req, res) => {
  try {
    const journal = await db.getJournalById(req.params.id, req.user.id);
    if (!journal) {
      return res.status(404).json({ error: 'Journal entry not found' });
    }
    res.json(journal);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch journal', details: error.message });
  }
});

