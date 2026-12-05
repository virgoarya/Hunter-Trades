const express = require('express');
const { db } = require('../db');

const router = express.Router();

// Adapter registry: maps broker adapter names to sync implementations
const adapters = {
  manual: {
    name: 'manual',
    label: 'Manual',
    needsOAuth: false,
    sync: async (user, config) => { return []; }, // broker not connected; manual entry handled via journals
  },
  csv: {
    name: 'csv',
    label: 'CSV Import',
    needsOAuth: false,
    sync: async (user, config) => {
      if (!config.csvPath) return [];
      const fs = require('fs');
      const content = fs.readFileSync(config.csvPath, 'utf8');
      const lines = content.trim().split('\n');
      const rows = [];
      for (const line of lines.slice(1)) {
        const [symbol, position, entry_time, exit_time, pnl] = line.split(',').map(s => s.trim());
        if (!symbol) continue;
        rows.push({ symbol, position, entry_time, exit_time, pnl: parseFloat(pnl) || 0 });
      }
      return rows;
    },
  },
  oauth: {
    name: 'oauth',
    label: 'OAuth (Binance/Bybit)',
    needsOAuth: true,
    sync: async (user, config) => { return []; }, // placeholder for OAuth broker sync
  },
  read_only_api: {
    name: 'read_only_api',
    label: 'Read-only API',
    needsOAuth: true,
    sync: async (user, config) => { return []; }, // placeholder for read-only broker API
  },
};

// List adapters
router.get('/adapters', (req, res) => {
  res.json(Object.values(adapters).map(a => ({ name: a.name, label: a.label, needsOAuth: a.needsOAuth })));
});

// List integrations
router.get('/', async (req, res) => {
  try {
    const integrations = await db.getIntegrations(req.user.id);
    const imported = await db.getImportedTrades(req.user.id);
    res.json({ integrations, importedTrades: imported });
  } catch (err) {
    console.error('GET integrations error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Create/update integration
router.post('/', async (req, res) => {
  const { broker_name, external_id, config } = req.body || {};
  if (!broker_name || !adapters[broker_name]) return res.status(400).json({ error: 'Invalid broker_name' });
  try {
    const integration = await db.createIntegration({ user_id: req.user.id, broker_name, external_id, config });
    res.status(201).json(integration);
  } catch (err) {
    console.error('POST integrations error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Update integration
router.put('/:id', async (req, res) => {
  const { external_id, is_active, config } = req.body || {};
  try {
    const updated = await db.updateIntegration(req.params.id, req.user.id, { external_id, is_active, config });
    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json(updated);
  } catch (err) {
    console.error('PUT integrations/:id error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Delete integration
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await db.deleteIntegration(req.params.id, req.user.id);
    if (!deleted) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE integrations/:id error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Sync: push adapter output to imported_trades
router.post('/:id/sync', async (req, res) => {
  try {
    const integrations = await db.getIntegrations(req.user.id);
    const integration = integrations.find(i => i.id === req.params.id);
    if (!integration) return res.status(404).json({ error: 'Integration not found' });
    const adapter = adapters[integration.broker_name];
    if (!adapter) return res.status(400).json({ error: 'Unknown adapter' });
    const rows = await adapter.sync(req.user, integration.config || {});
    const created = [];
    for (const row of rows) {
      const trade = await db.createImportedTrade({
        user_id: req.user.id,
        integration_id: integration.id,
        external_id: row.external_id || `${row.entry_time}_${row.symbol}`,
        ...row,
      });
      if (trade) created.push(trade);
    }
    res.json({ synced: created.length, trades: created });
  } catch (err) {
    console.error('POST integrations/:id/sync error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
