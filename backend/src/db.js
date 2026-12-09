require('dotenv').config({ path: require('path').join(__dirname, '../.env'), override: true });
const { Pool } = require('pg');
const crypto = require('crypto');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'huntertrades',
  user: process.env.DB_USER || 'huntertrades',
  password: process.env.DB_PASSWORD || 'huntertrades_password',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  keepAlive: true,
  keepAliveInitialDelayMillis: 10000,
  options: '-c client_encoding=UTF8',
  ssl: false,
});

// ----------------------------------------------------------------------
// 2. Schema bootstrap (run once at boot)
// ----------------------------------------------------------------------
let schemaPromise = null;
async function ensureSchema() {
  if (schemaPromise) return schemaPromise;
  schemaPromise = (async () => {
    const client = await pool.connect();
    try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id            uuid PRIMARY KEY,
        discord_id    varchar(255) UNIQUE NOT NULL,
        email         varchar(255),
        tier          integer DEFAULT 0 NOT NULL,
        subscription_status varchar(20) DEFAULT 'inactive' NOT NULL,
        created_at    timestamptz NOT NULL DEFAULT now(),
        updated_at    timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS journals (
        id           uuid PRIMARY KEY,
        user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        account_id   uuid,
        symbol       varchar(20) NOT NULL,
        position     varchar(10) NOT NULL,
        entry_time   timestamptz NOT NULL,
        exit_time    timestamptz,
        pnl          numeric(12,2) NOT NULL DEFAULT 0,
        emotion      varchar(50) NOT NULL DEFAULT 'Neutral',
        notes        text NOT NULL DEFAULT '',
        -- Prop Firm Risk Management fields
        stop_loss    numeric(12,2) DEFAULT 0,
        take_profit  numeric(12,2) DEFAULT 0,
        risk_pct     numeric(5,2) DEFAULT 0,
        position_size numeric(12,2) DEFAULT 0,
        account_balance_at_trade numeric(12,2) DEFAULT 0,
        projected_pnl numeric(12,2) DEFAULT 0,
        breach_detected boolean DEFAULT false,
        entry_price  numeric(12,2) DEFAULT 0,
        created_at   timestamptz NOT NULL DEFAULT now(),
        updated_at   timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS accounts (
        id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name        varchar(100) NOT NULL DEFAULT 'Account',
        account_id  varchar(50) NOT NULL,           -- External account identifier
        account_type varchar(20) NOT NULL DEFAULT 'live',  -- live, demo, ir
        balance     numeric(12,2) DEFAULT 0,
        currency    varchar(5) NOT NULL DEFAULT 'USD',
        is_active   boolean DEFAULT true,
        created_at  timestamptz NOT NULL DEFAULT now(),
        UNIQUE(user_id, account_id)
      );

      CREATE TABLE IF NOT EXISTS screenshots (
        id         uuid PRIMARY KEY,
        journal_id uuid NOT NULL REFERENCES journals(id) ON DELETE CASCADE,
        account_id uuid REFERENCES accounts(id) ON DELETE SET NULL,
        type       varchar(10) NOT NULL,
        url        text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS ai_reviews (
        id           uuid PRIMARY KEY,
        journal_id   uuid NOT NULL REFERENCES journals(id) ON DELETE CASCADE,
        review_text  text NOT NULL,
        score        integer NOT NULL DEFAULT 75,
        created_at   timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS env_config (
        key   varchar(100) PRIMARY KEY,
        value text NOT NULL,
        updated_at    timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS daily_journals (
        id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        date       date NOT NULL,
        mood       varchar(50) NOT NULL DEFAULT 'Neutral',
        plan       varchar(20) NOT NULL,
        risk_appetite numeric(5,2) NOT NULL DEFAULT 0,
        notes      text NOT NULL DEFAULT '',
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS journal_imports (
        id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        external_id varchar(255) NOT NULL,
        imported_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS audit_log (
        id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        action     varchar(255) NOT NULL,
        detail     text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      );

      -- Quota / usage bookkeeping
      CREATE TABLE IF NOT EXISTS ai_review_quota (
        user_id     uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        week_start  date NOT NULL,
        used        integer NOT NULL DEFAULT 0,
        CONSTRAINT unique_week UNIQUE (user_id, week_start)
      );

      CREATE TABLE IF NOT EXISTS subscription_cycles (
        id               uuid PRIMARY KEY,
        user_id          uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        midtrans_sub_id  varchar(255) NOT NULL,
        next_billing     timestamptz NOT NULL,
        status           varchar(20) NOT NULL DEFAULT 'active',
        created_at       timestamptz NOT NULL DEFAULT now(),
        updated_at       timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS payment_orders (
        id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id            varchar(255) NOT NULL UNIQUE,
        user_id             uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        plan                varchar(20) NOT NULL,
        amount              integer NOT NULL,
        status              varchar(20) NOT NULL DEFAULT 'pending',
        created_at          timestamptz NOT NULL DEFAULT now(),
        updated_at          timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS badges (
        id          uuid PRIMARY KEY,
        user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        badge_name  varchar(100) NOT NULL,
        description text,
        earned_at   timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS shared_setups (
        id           uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        journal_id   uuid REFERENCES journals(id) ON DELETE SET NULL,
        symbol       varchar(20) NOT NULL,
        position     varchar(10) NOT NULL,
        pnl          numeric(12,2) NOT NULL DEFAULT 0,
        notes        text NOT NULL DEFAULT '',
        shared_at    timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS trading_plans (
        id           uuid PRIMARY KEY,
        user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        rules        jsonb NOT NULL,
        is_approved  boolean DEFAULT false,
        created_at   timestamptz NOT NULL DEFAULT now(),
        updated_at   timestamptz NOT NULL DEFAULT now()
      );

      -- User Rule Progress Table
      CREATE TABLE IF NOT EXISTS user_rule_progress (
        user_id        uuid REFERENCES users(id) ON DELETE CASCADE,
        period_start   date NOT NULL,
        current_loss   numeric(12,2) DEFAULT 0,
        current_drawdown numeric(12,2) DEFAULT 0,
        PRIMARY KEY (user_id, period_start)
      );

      -- Funding Stage Tracker
      CREATE TABLE IF NOT EXISTS funding (
        id            uuid PRIMARY KEY,
        user_id       uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        phase         varchar(20) NOT NULL, -- 'evaluation', 'verification', 'funded'
        target_pct    numeric(5,2) NOT NULL DEFAULT 10.00, -- Target profit percentage
        current_pct   numeric(5,2) NOT NULL DEFAULT 0.00, -- Current profit percentage
        start_balance numeric(12,2) NOT NULL DEFAULT 0, -- Starting balance for this phase
        is_funded     boolean DEFAULT false,
        updated_at    timestamptz DEFAULT now()
      );

      -- Admin user bootstrap (first admin created)
      INSERT INTO env_config (key, value) VALUES
        ('DISCORD_SERVER_ID', '123456789012345678'),
        ('DISCORD_CLIENT_ID', 'hunter_trades_client_id'),
        ('XENDIT_PUBLIC_KEY', 'xnd_public_test_key'),
        ('AI_COACH_FREE_LIMIT_WEEKLY', '1'),
        ('FEATURE_FLAG_UNLIMITED_AI', 'true'),
        ('PAYMENT_PROVIDER', 'midtrans')
      ON CONFLICT (key) DO NOTHING;

      -- Migrations applied
      ALTER TABLE journals ALTER COLUMN account_id DROP NOT NULL;
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'journals_account_id_fkey') THEN
          ALTER TABLE journals ADD CONSTRAINT journals_account_id_fkey
            FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE SET NULL;
        END IF;
      END $$;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS midtrans_sub_id varchar(255);
      ALTER TABLE users ADD COLUMN IF NOT EXISTS subscription_ends_at timestamptz;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS subscription_plan varchar(20) DEFAULT 'pro';

      -- Prop Firm Risk Management columns migration
      ALTER TABLE journals ADD COLUMN IF NOT EXISTS stop_loss numeric(12,2) DEFAULT 0;
      ALTER TABLE journals ADD COLUMN IF NOT EXISTS take_profit numeric(12,2) DEFAULT 0;
      ALTER TABLE journals ADD COLUMN IF NOT EXISTS risk_pct numeric(5,2) DEFAULT 0;
      ALTER TABLE journals ADD COLUMN IF NOT EXISTS position_size numeric(12,2) DEFAULT 0;
      ALTER TABLE journals ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
      ALTER TABLE journals ADD COLUMN IF NOT EXISTS account_balance_at_trade numeric(12,2) DEFAULT 0;
      ALTER TABLE journals ADD COLUMN IF NOT EXISTS projected_pnl numeric(12,2) DEFAULT 0;
      ALTER TABLE journals ADD COLUMN IF NOT EXISTS breach_detected boolean DEFAULT false;
      ALTER TABLE journals ADD COLUMN IF NOT EXISTS entry_price numeric(12,2) DEFAULT 0;
      ALTER TABLE alert_rules ADD COLUMN IF NOT EXISTS limit_value numeric(12,2) NOT NULL DEFAULT 0;
      ALTER TABLE alert_rules ADD COLUMN IF NOT EXISTS period varchar(20) NOT NULL DEFAULT 'daily';
      ALTER TABLE alert_rules ADD COLUMN IF NOT EXISTS channels jsonb DEFAULT '[]';      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

      -- Prop Firm Rules
      CREATE TABLE IF NOT EXISTS prop_firm_rules (
        id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        rule_type   varchar(50) NOT NULL,
        limit_value numeric(12,2) NOT NULL,
        period      varchar(20) NOT NULL DEFAULT 'daily',
        is_active   boolean NOT NULL DEFAULT true,
        created_at  timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS idx_prop_firm_rules_user ON prop_firm_rules (rule_type, is_active);

      -- Integrations (broker connection config)
      CREATE TABLE IF NOT EXISTS integrations (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        broker_name varchar(50) NOT NULL CHECK (broker_name IN ('manual', 'csv', 'oauth', 'read_only_api')),
        external_id varchar(255),
        is_active boolean NOT NULL DEFAULT false,
        config jsonb,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (user_id, broker_name)
      );
      CREATE INDEX IF NOT EXISTS idx_integrations_user ON integrations (user_id, broker_name);

      -- Insight reveal tracking
      CREATE TABLE IF NOT EXISTS insight_reveals (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        week_start date NOT NULL,
        slot integer NOT NULL DEFAULT 1,
        revealed_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT unique_week_slot UNIQUE (user_id, week_start, slot)
      );

      -- Migration: add slot column and new unique constraint if table exists with old schema
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'insight_reveals' AND column_name = 'slot') THEN
          ALTER TABLE insight_reveals ADD COLUMN slot integer NOT NULL DEFAULT 1;
        END IF;
        -- Drop old unique constraint if exists, add new one
        ALTER TABLE insight_reveals DROP CONSTRAINT IF EXISTS unique_week;
        ALTER TABLE insight_reveals DROP CONSTRAINT IF EXISTS unique_week_slot;
        ALTER TABLE insight_reveals DROP CONSTRAINT IF EXISTS insight_reveals_user_id_week_start_key;
        ALTER TABLE insight_reveals ADD CONSTRAINT unique_week_slot UNIQUE (user_id, week_start, slot);
      END $$;

      -- Alert Rules
      CREATE TABLE IF NOT EXISTS alert_rules (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        rule_type varchar(50) NOT NULL,
        limit_value numeric(12,2) NOT NULL,
        period varchar(20) NOT NULL DEFAULT 'daily',
        condition_json jsonb NOT NULL DEFAULT '{}',
        is_active boolean NOT NULL DEFAULT true,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS idx_alert_rules_user ON alert_rules (user_id, rule_type, is_active);

      -- Alert History
      CREATE TABLE IF NOT EXISTS alert_history (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        rule_id uuid REFERENCES alert_rules(id) ON DELETE SET NULL,
        alert_type varchar(50) NOT NULL,
        message text NOT NULL,
        severity varchar(20) NOT NULL DEFAULT 'warning',
        dedupe_key varchar(255) NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (user_id, dedupe_key)
      );
      CREATE INDEX IF NOT EXISTS idx_alert_history_user ON alert_history (user_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_alert_history_dedupe ON alert_history (user_id, dedupe_key);

      -- Imported trades (broker sync cache / adapter registry output)
      CREATE TABLE IF NOT EXISTS imported_trades (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        integration_id uuid REFERENCES integrations(id) ON DELETE SET NULL,
        external_id varchar(255),
        symbol varchar(20) NOT NULL,
        position varchar(10) NOT NULL,
        entry_time timestamptz NOT NULL,
        exit_time timestamptz,
        pnl numeric(12,2) DEFAULT 0,
        notes text DEFAULT '',
        created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE(user_id, integration_id, external_id)
      );
      CREATE INDEX IF NOT EXISTS idx_imported_trades_user ON imported_trades (user_id, created_at);
      CREATE TABLE IF NOT EXISTS user_boards (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name varchar(100) NOT NULL,
        slug varchar(50) NOT NULL,
        is_default boolean DEFAULT false,
        layout_json jsonb NOT NULL DEFAULT '[]',
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );

    `);
    } finally {
      client.release();
    }
  })().catch((err) => {
    // Allow retry on next call after a transient boot/connect failure.
    schemaPromise = null;
    throw err;
  });
  return schemaPromise;
}

ensureSchema().catch((err) => console.error('DB schema bootstrap failed:', err.message));

// ----------------------------------------------------------------------
// 3. Query helpers
// ----------------------------------------------------------------------
function now() {
  return new Date().toISOString();
}

async function query(text, params = []) {
  const res = await pool.query(text, params);
  return res.rows;
}

// CSV Export helpers
function escapeCsv(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

// Public wrapper (kept close to original API surface)
class Db {
  constructor() {
    this._initialized = false;
  }

  async init() {
    if (this._initialized) return;
    this._initialized = true;
    await ensureSchema();
  }

  // --- users ---
  async findUserByDiscordId(discordId) {
    const rows = await query('SELECT * FROM users WHERE discord_id = $1', [discordId]);
    return rows[0] ? this._hydrateUser(rows[0]) : null;
  }

  async findUserById(id) {
    const rows = await query('SELECT * FROM users WHERE id = $1', [id]);
    return rows[0] ? this._hydrateUser(rows[0]) : null;
  }

  async createUser({ discord_id, email, tier = 0, subscription_status = 'inactive', midtrans_sub_id = null }) {
    const id = crypto.randomUUID();
    const ts = now();
    const res = await pool.query(
      `INSERT INTO users (id, discord_id, email, tier, subscription_status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [id, discord_id, email, tier, subscription_status, ts, ts]
    );
    return this._hydrateUser(res.rows[0]);
  }

  async updateUser(id, updates) {
    const allowed = ['tier', 'subscription_status', 'subscription_plan', 'midtrans_sub_id'];
    const setClauses = [];
    const values = [];
    for (const [k, v] of Object.entries(updates)) {
      if (allowed.includes(k)) {
        values.push(v);
        setClauses.push(`${k} = $${values.length}`);
      }
    }
    if (!setClauses.length) return null;
    setClauses.push('updated_at = now()');
    const whereIndex = values.length + 1;
    values.push(id);
    const res = await pool.query(
      `UPDATE users SET ${setClauses.join(', ')} WHERE id = $${whereIndex} RETURNING *`,
      values
    );
    return res.rows[0] ? this._hydrateUser(res.rows[0]) : null;
  }
  async checkBreach(userId, data) {
    const { account_balance_at_trade, entry_price, stop_loss, take_profit, position_size, projected_pnl } = data || {};
    const balance = parseFloat(account_balance_at_trade) || 0;
    const projectedLoss = parseFloat(projected_pnl) || 0;
    const position = parseFloat(position_size) || 0;
    // A breach occurs if projected loss exceeds 1% of account balance
    const breach = projectedLoss < -balance * 0.01;
    return { breach_detected: breach };
  }
  _hydrateUser(row) {
    return {
      id: row.id,
      discord_id: row.discord_id,
      email: row.email,
      tier: row.tier,
      subscription_status: row.subscription_status,
      subscription_plan: row.subscription_plan,
      subscription_ends_at: row.subscription_ends_at,
      midtrans_sub_id: row.midtrans_sub_id,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  // --- journals ---
  async createJournal({ user_id, symbol, position, entry_time, exit_time, pnl, emotion, notes, account_id = null, ...riskFields }) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const {
      stop_loss = 0,
      take_profit = 0,
      risk_pct = 0,
      position_size = 0,
      account_balance_at_trade = 0,
      projected_pnl = 0,
      breach_detected = false,
      tags = [],
      template_id = null
    } = riskFields;

    let accountId = account_id;
    if (!accountId) {
      const acctRows = await query('SELECT id FROM accounts WHERE user_id = $1 AND is_active = true ORDER BY created_at ASC LIMIT 1', [user_id]);
      if (acctRows[0]) {
        accountId = acctRows[0].id;
      } else {
        const created = await this.createAccount({
          user_id,
          name: 'Demo Account',
          account_id: `DEMO-${String(user_id).slice(0, 16)}`,
          account_type: 'demo',
        });
        accountId = created.id;
      }
    }
    const res = await pool.query(
      `INSERT INTO journals
        (id, user_id, account_id, symbol, position, entry_time, exit_time, pnl, emotion, notes, tags, template_id,
         stop_loss, take_profit, risk_pct, position_size, account_balance_at_trade,
         projected_pnl, breach_detected, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $20)
       RETURNING *`,
      [
        id, user_id, accountId, symbol, position, entry_time || now, exit_time || null, pnl || 0,
        emotion || 'Neutral', notes || '', JSON.stringify(tags), template_id, stop_loss, take_profit, risk_pct,
        position_size, account_balance_at_trade, projected_pnl, breach_detected, now
      ]
    );
    return this._hydrateJournal(res.rows[0]);
  }

  async getUserAccounts(userId) {
    const rows = await query('SELECT * FROM accounts WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    return rows;
  }

  async createAccount({ user_id, name = 'Account', account_id, account_type = 'live', balance = 0, currency = 'USD' }) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const res = await pool.query(
      `INSERT INTO accounts (id, user_id, name, account_id, account_type, balance, currency, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [id, user_id, name, account_id, account_type, balance, currency, now]
    );
    return res.rows[0];
  }

  async updateAccount(id, userId, updates) {
    const { name, balance, account_type, currency, is_active } = updates;
    const setFields = [];
    const params = [];
    let paramIdx = 1;
    if (name !== undefined) { setFields.push(`name = $${paramIdx++}`); params.push(name); }
    if (balance !== undefined) { setFields.push(`balance = $${paramIdx++}`); params.push(balance); }
    if (account_type !== undefined) { setFields.push(`account_type = $${paramIdx++}`); params.push(account_type); }
    if (currency !== undefined) { setFields.push(`currency = $${paramIdx++}`); params.push(currency); }
    if (is_active !== undefined) { setFields.push(`is_active = $${paramIdx++}`); params.push(is_active); }
    setFields.push(`id = $${paramIdx++}`);
    params.push(id);
    params.push(userId);
    const sql = `UPDATE accounts SET ${setFields.join(', ')} WHERE id = $${paramIdx - 1} AND user_id = $${paramIdx - 0} RETURNING *`;
    const res = await pool.query(sql, params);
    return res.rows[0] || null;
  }

  async deleteAccount(id, userId) {
    const res = await pool.query('DELETE FROM accounts WHERE id = $1 AND user_id = $2 RETURNING id', [id, userId]);
    return res.rows.length > 0;
  }

  async getJournals(userId) {
    const rows = await query('SELECT * FROM journals WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    const journals = rows.map(r => this._hydrateJournal(r));
    if (journals.length === 0) return [];
    const ids = journals.map(j => `'${j.id}'`).join(',');
    const shotRows = await query(`SELECT journal_id, type, url FROM screenshots WHERE journal_id IN (${ids})`);
    const byJournal = {};
    for (const s of shotRows) {
      if (!byJournal[s.journal_id]) byJournal[s.journal_id] = [];
      byJournal[s.journal_id].push({ id: s.id, journal_id: s.journal_id, type: s.type, url: s.url });
    }
    return journals.map(j => ({ ...j, screenshots: byJournal[j.id] || [] }));
  }

  // --- imported_trades + integrations ---
  async getImportedTrades(userId) {
    const rows = await query('SELECT * FROM imported_trades WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    return rows;
  }

  async createImportedTrade({ user_id, integration_id = null, external_id, symbol, position, entry_time, exit_time, pnl = 0, notes = '' }) {
    const res = await query(
      `INSERT INTO imported_trades (user_id, integration_id, external_id, symbol, position, entry_time, exit_time, pnl, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (user_id, integration_id, external_id) DO NOTHING
       RETURNING *`,
      [user_id, integration_id, external_id, symbol, position, entry_time, exit_time, pnl, notes]
    );
    return res[0] || null;
  }

  async getIntegrations(userId) {
    return query('SELECT * FROM integrations WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
  }

  async createIntegration({ user_id, broker_name, external_id = null, config = {} }) {
    const res = await query(
      `INSERT INTO integrations (user_id, broker_name, external_id, config)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, broker_name) DO UPDATE SET external_id = $3, config = $4, updated_at = now()
       RETURNING *`,
      [user_id, broker_name, external_id, JSON.stringify(config)]
    );
    return res[0];
  }

  async updateIntegration(id, userId, updates) {
    const setFields = [];
    const params = [];
    let paramIdx = 1;
    if (updates.external_id !== undefined) { setFields.push(`external_id = $${paramIdx++}`); params.push(updates.external_id); }
    if (updates.is_active !== undefined) { setFields.push(`is_active = $${paramIdx++}`); params.push(updates.is_active); }
    if (updates.config !== undefined) { setFields.push(`config = $${paramIdx++}`); params.push(JSON.stringify(updates.config)); }
    if (setFields.length === 0) {
      const rows = await query('SELECT * FROM integrations WHERE id = $1 AND user_id = $2', [id, userId]);
      return rows[0] || null;
    }
    setFields.push('updated_at = now()');
    params.push(id, userId);
    const sql = `UPDATE integrations SET ${setFields.join(', ')} WHERE id = $${paramIdx} AND user_id = $${paramIdx + 1} RETURNING *`;
    const res = await pool.query(sql, params);
    return res.rows[0] || null;
  }

  async deleteIntegration(id, userId) {
    const res = await pool.query('DELETE FROM integrations WHERE id = $1 AND user_id = $2 RETURNING id', [id, userId]);
    return res.rows.length > 0;
  }

  async getJournalById(id, userId) {
    const row = await query('SELECT * FROM journals WHERE id = $1 AND user_id = $2', [id, userId]);
    if (!row[0]) return null;
    const journal = this._hydrateJournal(row[0]);
    journal.screenshots = await this.getScreenshotsByJournalId(id);
    journal.ai_review = await this.getAiReviewByJournalId(id);
    return journal;
  }

  async getScreenshotsByJournalId(journalId) {
    const rows = await query('SELECT * FROM screenshots WHERE journal_id = $1 ORDER BY created_at ASC', [journalId]);
    return rows.map(r => this._hydrateScreenshot(r));
  }

  async updateJournal(id, userId, updates) {
    if (Object.keys(updates).length === 0) return this.getJournalById(id, userId);
    const allowed = [
      'symbol', 'position', 'entry_time', 'exit_time', 'pnl', 'emotion', 'notes',
      'stop_loss', 'take_profit', 'risk_pct', 'position_size',
      'account_balance_at_trade', 'projected_pnl', 'breach_detected'
    ];
    const setClauses = [];
    const values = [];
    for (const key of allowed) {
      if (updates[key] !== undefined) {
        setClauses.push(`${key} = $${values.length + 1}`);
        values.push(updates[key]);
      }
    }
    values.push(id, userId);
    const res = await pool.query(
      `UPDATE journals SET ${setClauses.join(', ')}, updated_at = now() WHERE id = $${values.length - 1} AND user_id = $${values.length} RETURNING *`,
      values
    );
    return res.rows[0] ? this._hydrateJournal(res.rows[0]) : null;
  }

  async deleteJournal(id, userId) {
    const res = await pool.query('DELETE FROM journals WHERE id = $1 AND user_id = $2 RETURNING id', [id, userId]);
    return res.rows.length > 0;
  }

  _hydrateJournal(row) {
    const num = (v) => (v === null || v === undefined ? 0 : Number(v));
    return {
      id: row.id,
      user_id: row.user_id,
      symbol: row.symbol,
      position: row.position,
      entry_time: row.entry_time,
      exit_time: row.exit_time,
      pnl: num(row.pnl),
      emotion: row.emotion,
      notes: row.notes,
      tags: row.tags || [],
      template_id: row.template_id || null,
      stop_loss: num(row.stop_loss),
      take_profit: num(row.take_profit),
      risk_pct: num(row.risk_pct),
      position_size: num(row.position_size),
      account_balance_at_trade: num(row.account_balance_at_trade),
      projected_pnl: num(row.projected_pnl),
      breach_detected: row.breach_detected,
      account_id: row.account_id || null,
      account_name: row.account_name || null,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  // --- screenshots ---
  async addScreenshot({ journal_id, type, url }) {
    const id = crypto.randomUUID();
    const res = await pool.query(
      `INSERT INTO screenshots (id, journal_id, type, url, created_at)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [id, journal_id, type, url, new Date().toISOString()]
    );
    return this._hydrateScreenshot(res.rows[0]);
  }

  async getScreenshotById(id) {
    const row = await query('SELECT * FROM screenshots WHERE id = $1', [id]);
    return row[0] ? this._hydrateScreenshot(row[0]) : null;
  }

  _hydrateScreenshot(row) {
    return {
      id: row.id,
      journal_id: row.journal_id,
      type: row.type,
      url: row.url,
      created_at: row.created_at,
    };
  }

  // --- ai_reviews ---
  async createAiReview({ journal_id, review_text, score }) {
    const id = crypto.randomUUID();
    const res = await pool.query(
      `INSERT INTO ai_reviews (id, journal_id, review_text, score, created_at)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [id, journal_id, review_text, parseInt(score, 10), new Date().toISOString()]
    );
    return this._hydrateAiReview(res.rows[0]);
  }

  async getAiReviewByJournalId(journalId) {
    const row = await query('SELECT * FROM ai_reviews WHERE journal_id = $1', [journalId]);
    return row[0] ? this._hydrateAiReview(row[0]) : null;
  }

  async getAiReviewsForUser(userId) {
    const rows = await query(`SELECT r.* FROM ai_reviews r
                              JOIN journals j ON j.id = r.journal_id
                              WHERE j.user_id = $1 ORDER BY r.created_at DESC`, [userId]);
    return rows.map(r => this._hydrateAiReview(r));
  }

  _hydrateAiReview(row) {
    return {
      id: row.id,
      journal_id: row.journal_id,
      review_text: row.review_text,
      score: row.score,
      created_at: row.created_at,
    };
  }

  // --- env_config ---
  async getEnvConfig() {
    const rows = await query('SELECT key, value FROM env_config');
    const result = {};
    for (const r of rows) result[r.key] = r.value;
    return result;
  }

  async setEnvConfig(key, value) {
    const res = await pool.query(
      `INSERT INTO env_config (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = now()`,
      [key, String(value)]
    );
    return { key, value: String(value) };
  }

  // --- ai quota ---
  async countAiReviewsForUserSince(userId, sinceIso) {
    const start = new Date(sinceIso).toISOString();
    const rows = await query(
      `SELECT COUNT(*)::int AS c FROM ai_review_quota q
       JOIN users u ON u.id = q.user_id
       WHERE q.user_id = $1 AND q.week_start >= DATE_TRUNC('week', $2)::date`,
      [userId, sinceIso]
    );
    const cached = rows[0]?.c || 0;
    // actual count from reviews
    const reviews = await this.getAiReviewsForUser(userId);
    const recent = reviews.filter(r => new Date(r.created_at) >= new Date(sinceIso)).length;
    return Math.max(cached, recent);
  }

  async recordAiReviewUsed(userId) {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay()); // Monday
    await pool.query(
      `INSERT INTO ai_review_quota (user_id, week_start, used)
       VALUES ($1, $2, 1)
       ON CONFLICT (user_id, week_start) DO UPDATE SET used = ai_review_quota.used + 1`,
      [userId, weekStart.toISOString().slice(0, 10)]
    );
  }

  async getSubscriptionStatus(userId) {
    const user = await this.findUserById(userId);
    if (!user) return null;
    const active = user.subscription_status === 'active';
    const plan = user.subscription_plan || 'pro';
    const planCost = plan === 'enterprise' ? 'Rp 499.000' : 'Rp 120.000';
    return {
      user_id: user.id,
      subscription_status: user.subscription_status,
      subscription_plan: plan,
      is_active: active,
      monthly_cost: active ? planCost : null,
      unlimited_ai_reviews: active,
      advanced_analytics: active,
      priority_support: active,
      next_billing_date: active ? (user.subscription_ends_at || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()) : null,
      midtrans_sub_id: user.midtrans_sub_id,
    };
  }

  async activateSubscription(userId, midtransSubId, nextBilling, plan = 'pro') {
    await pool.query(
      `UPDATE users SET subscription_status = 'active', subscription_ends_at = $1, midtrans_sub_id = $2, subscription_plan = $4, updated_at = now() WHERE id = $3`,
      [nextBilling, midtransSubId, userId, plan]
    );
    const id = crypto.randomUUID();
    await pool.query(
      `INSERT INTO subscription_cycles (id, user_id, midtrans_sub_id, next_billing, status)
       VALUES ($1, $2, $3, $4, 'active')`,
      [id, userId, midtransSubId, nextBilling]
    );
  }
  async createPaymentOrder(orderId, userId, plan, amount) {
    return query(
      `INSERT INTO payment_orders (order_id, user_id, plan, amount) VALUES ($1, $2, $3, $4)
       ON CONFLICT (order_id) DO NOTHING RETURNING *`,
      [orderId, userId, plan, amount]
    );
  }

  async getPaymentOrder(orderId) {
    return query('SELECT * FROM payment_orders WHERE order_id = $1', [orderId]);
  }

  async updatePaymentOrderStatus(orderId, status) {
    await pool.query(
      'UPDATE payment_orders SET status = $1, updated_at = now() WHERE order_id = $2',
      [status, orderId]
    );
  }

  async deactivateSubscription(userId) {
    await pool.query(
      `UPDATE users SET subscription_status = 'inactive', subscription_ends_at = NULL, midtrans_sub_id = NULL, updated_at = now() WHERE id = $1`,
      [userId]
    );
    await pool.query('DELETE FROM subscription_cycles WHERE user_id = $1', [userId]);
  }

   // --- audit ---
   async logAction(userId, action, detail) {
     const id = crypto.randomUUID();
    await pool.query(
      `INSERT INTO audit_log (id, user_id, action, detail) VALUES ($1, $2, $3, $4)`,
      [id, userId, action, detail || '']
    );
  }

  // --- analytics queries ---
  async queryUserStats(userId) {
    const rows = await query(`
      SELECT
        COUNT(*)::int AS total_trades,
        COUNT(*) FILTER (WHERE pnl > 0) AS winning_trades,
        COUNT(*) FILTER (WHERE pnl < 0) AS losing_trades,
        COALESCE(SUM(pnl), 0)::numeric AS total_pnl,
        COALESCE(AVG(pnl), 0)::numeric AS avg_pnl,
        COALESCE(MAX(pnl), 0)::numeric AS best_trade,
        COALESCE(MIN(pnl), 0)::numeric AS worst_trade
      FROM journals
      WHERE user_id = $1
    `, [userId]);
    return rows[0] || {
      total_trades: 0,
      winning_trades: 0,
      losing_trades: 0,
      total_pnl: 0,
      avg_pnl: 0,
      best_trade: 0,
      worst_trade: 0,
    };
  }

  async getDetailedAnalytics(userId, range = '30') {
    const now = new Date();
    const days = parseInt(range, 10) === 0 ? 0 : (parseInt(range, 10) || 30);
    const start = new Date(now.getTime() - days * 86400000).toISOString().slice(0, 10);

    // Trade counts + PnL per day
    const tradeRows = await query(
      `SELECT
        DATE(entry_time) AS date,
        COUNT(*)::int AS total_trades,
        COUNT(*) FILTER (WHERE pnl > 0) AS wins,
        COUNT(*) FILTER (WHERE pnl < 0) AS losses,
        COALESCE(SUM(pnl), 0)::numeric AS daily_pnl
       FROM journals
       WHERE user_id = $1 AND DATE(entry_time) >= $2
       GROUP BY DATE(entry_time)
       ORDER BY DATE(entry_time) ASC`,
      [userId, start]
    );

    // Running balance curve (cumulative PnL)
    const balanceRows = await query(
      `SELECT
        DATE(entry_time) AS date,
        SUM(pnl)::numeric AS cum_pnl
       FROM journals
       WHERE user_id = $1 AND DATE(entry_time) >= $2
       GROUP BY DATE(entry_time)
       ORDER BY DATE(entry_time) ASC`,
      [userId, start]
    );

    // Drawdown series (running balance - running peak)
    const drawdownRows = await query(
      `SELECT
        DATE(entry_time) AS date,
        SUM(pnl)::numeric AS cum_pnl,
        SUM(SUM(pnl)) OVER (ORDER BY DATE(entry_time)) AS running_total
       FROM journals
       WHERE user_id = $1 AND DATE(entry_time) >= $2
       GROUP BY DATE(entry_time)
       ORDER BY DATE(entry_time) ASC`,
      [userId, start]
    );
    const runningPeak = [];
    let peak = 0;
    for (const r of drawdownRows) {
      if (r.running_total > peak) peak = r.running_total;
      runningPeak.push(peak);
    }
    const drawdownData = [];
    for (let i = 0; i < drawdownRows.length; i++) {
      const dd = runningPeak[i] > 0 ? ((drawdownRows[i].cum_pnl - runningPeak[i]) / runningPeak[i]) * 100 : 0;
      drawdownData.push({ date: drawdownRows[i].date, value: parseFloat(dd.toFixed(2)) });
    }

    // Win-rate & risk stats
    const winRate = tradeRows.length > 0
      ? ((parseInt(tradeRows[tradeRows.length - 1].wins) / parseInt(tradeRows[tradeRows.length - 1].total_trades)) * 100).toFixed(1)
      : '0';

    return {
      range,
      start,
      trades: tradeRows,
      balance: balanceRows,
      drawdown: drawdownData,
      win_rate: winRate,
      total_trades: parseInt(tradeRows.reduce((a, r) => a + r.total_trades, 0)),
      total_pnl: parseFloat(tradeRows.reduce((a, r) => a + Number(r.daily_pnl), 0)).toFixed(2),
      avg_daily_pnl: tradeRows.length > 0 ? (parseFloat(tradeRows.reduce((a, r) => a + Number(r.daily_pnl), 0)) / tradeRows.length).toFixed(2) : '0'
    };
  }
  async getSessionHeatmap(userId, range = '30') {
    const start = new Date(Date.now() - (parseInt(range, 10) || 30) * 86400000);
    return query(
      `SELECT
        EXTRACT(HOUR FROM entry_time AT TIME ZONE 'Asia/Jakarta')::int AS hour,
        symbol,
        COUNT(*)::int AS trades,
        COUNT(*) FILTER (WHERE pnl > 0) AS wins,
        COALESCE(SUM(pnl), 0)::numeric AS pnl
       FROM journals
       WHERE user_id = $1 AND entry_time >= $2
       GROUP BY hour, symbol
       ORDER BY symbol, hour`,
      [userId, start]
    );
  }

  async queryUserEmotionStats(userId) {
    const rows = await query(
      `SELECT emotion, COUNT(*)::int AS count,
              COALESCE(SUM(pnl), 0)::numeric AS total_pnl,
              COALESCE(AVG(pnl), 0)::numeric AS avg_pnl
       FROM journals
       WHERE user_id = $1
       GROUP BY emotion
       ORDER BY total_pnl DESC`,
      [userId]
    );
    return rows;
  }

  // --- admin queries ---
  async getUsers() {
    return query('SELECT * FROM users ORDER BY created_at DESC');
  }

  async getLogs() {
    return query('SELECT * FROM audit_log ORDER BY created_at DESC LIMIT 100');
  }

  // --- Prop Firm Consistency Rules ---
  async getActiveRules() {
    return query('SELECT * FROM prop_firm_rules WHERE is_active = true');
  }

  async validateConsistencyRules(userId, proposed_trade) {
    const rules = await this.getActiveRules();
    const progress = await this.getUserProgress(userId);

    // Logic: validate trade against rules
    const violations = [];
    for (const rule of rules) {
      if (rule.rule_type === 'MAX_DAILY_LOSS' && (progress.current_loss + proposed_trade.risk) > rule.limit_value) {
        violations.push(`Exceeds daily loss limit of ${rule.limit_value}`);
      }
      // Add more rule checks...
    }
    return { valid: violations.length === 0, violations };
  }

  async getUserProgress(userId) {
    const today = new Date().toISOString().slice(0, 10);
    const rows = await query('SELECT * FROM user_rule_progress WHERE user_id = $1 AND period_start = $2', [userId, today]);
    return rows[0] || { current_loss: 0, current_drawdown: 0 };
  }

  async updateUserProgress(userId, periodStart, current_loss) {
    const id = crypto.randomUUID();

    await pool.query(
      `INSERT INTO user_rule_progress (id, user_id, period_start, current_loss, created_at)
       VALUES ($1, $2, $3, $4, now())
       ON CONFLICT (user_id, period_start) DO UPDATE SET
         current_loss = user_rule_progress.current_loss + EXCLUDED.current_loss
       RETURNING *`,
      [id, userId, periodStart, current_loss]
    );
    return this.getUserProgress(userId, periodStart);
  }

  // --- Rule CRUD (admin) ---
  async getRules() {
    return query('SELECT * FROM prop_firm_rules ORDER BY created_at DESC');
  }

  async getRuleById(id) {
    const rows = await query('SELECT * FROM prop_firm_rules WHERE id = $1', [id]);
    return rows[0] || null;
  }

  async createRule({ rule_type, limit_value, period, is_active }) {
    const id = crypto.randomUUID();
    const res = await pool.query(
      `INSERT INTO prop_firm_rules (id, rule_type, limit_value, period, is_active, created_at)
       VALUES ($1, $2, $3, $4, $5, now()) RETURNING *`,
      [id, rule_type, limit_value, period, is_active]
    );
    return res.rows[0];
  }

  async updateRule(id, updates) {
    const now = new Date().toISOString();
    const setFields = [];
    const values = [];
    let paramIndex = 1;
    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined) {
        setFields.push(`${key} = $${paramIndex}`);
        values.push(typeof value === 'number' ? value : value);
        paramIndex++;
      }
    });
    if (setFields.length === 0) return this.getRuleById(id);
    values.push(id);
    const res = await pool.query(
      `UPDATE prop_firm_rules SET ${setFields.join(', ')}, created_at = now() WHERE id = $${paramIndex} RETURNING *`,
      values
    );
    return res.rows[0];
  }

  async deleteRule(id) {
    const res = await pool.query('DELETE FROM prop_firm_rules WHERE id = $1 RETURNING id', [id]);
    return res.rows[0] ? { id } : null;
  }

  // --- Funding Stage Tracker ---
  async getFundingStatus(userId) {
    const rows = await query(
      `SELECT * FROM funding WHERE user_id = $1 ORDER BY updated_at DESC LIMIT 1`,
      [userId]
    );
    if (!rows[0]) {
      return {
        phase: 'evaluation',
        target_pct: 10.00,
        current_pct: 0.00,
        start_balance: 0.00,
        is_funded: false
      };
    }
    return rows[0];
  }

  async updateFundingProgress(userId, current_pct, start_balance) {
    const today = new Date().toISOString().slice(0, 10);

    // Get existing funding record or create new one
    const existing = await this.getFundingStatus(userId);

    const target_pct = existing.target_pct || 10.00;
    const next_pct = existing.current_pct + current_pct;
    const is_funded = next_pct >= target_pct;

    const id = crypto.randomUUID();
    await pool.query(
      `INSERT INTO funding (id, user_id, phase, target_pct, current_pct, start_balance, is_funded, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, now())
       ON CONFLICT (user_id) DO UPDATE SET
         phase = CASE WHEN is_funded THEN 'funded' ELSE EXCLUDED.phase END,
         current_pct = $5,
         start_balance = EXCLUDED.start_balance,
         is_funded = $7,
         updated_at = now()
       RETURNING *`,
      [id, userId, existing.phase, target_pct, next_pct, start_balance || 0, is_funded]
    );
    return this.getFundingStatus(userId);
  }

  async getActiveFunding(userId) {
    const rows = await query(
      `SELECT * FROM funding WHERE user_id = $1 AND phase != 'funded' ORDER BY updated_at DESC LIMIT 1`,
      [userId]
    );
    return rows[0] || null;
  }

  async generateFundingOffer(userId, target_pct, phase) {
    const id = crypto.randomUUID();
    await pool.query(
      `INSERT INTO funding (id, user_id, phase, target_pct, current_pct, start_balance, is_funded, updated_at)
       VALUES ($1, $2, $3, $4, 0.00, 0.00, false, now())
       ON CONFLICT (user_id) DO UPDATE SET
         phase = $3,
         target_pct = $4,
         is_funded = false,
         updated_at = now()
       RETURNING *`,
      [id, userId, phase, target_pct]
    );
    return this.getFundingStatus(userId);
  }

  async advanceFundingPhase(userId, new_phase, target_pct) {
    const id = crypto.randomUUID();
    await pool.query(
      `UPDATE funding SET
        phase = $1,
        target_pct = $2,
        current_pct = 0.00,
        start_balance = 0.00,
        is_funded = false,
        updated_at = now()
       WHERE user_id = $3
       RETURNING *`,
      [new_phase, target_pct, userId]
    );
    return this.getFundingStatus(userId);
  }

  // --- Phase 9: Community & Social ---
  async getLeaderboard(limit = 20) {
    const rows = await query(
      `SELECT u.id, u.discord_id, u.email, u.tier,
        COUNT(j.id)::int AS total_trades,
        COALESCE(SUM(j.pnl), 0)::numeric AS total_pnl,
        COALESCE(AVG(j.pnl), 0)::numeric AS avg_pnl,
        COUNT(j.id) FILTER (WHERE j.pnl > 0)::int AS wins,
        COUNT(j.id) FILTER (WHERE j.pnl < 0)::int AS losses
      FROM users u
      LEFT JOIN journals j ON j.user_id = u.id
      WHERE u.subscription_status = 'active'
      GROUP BY u.id, u.discord_id, u.email, u.tier
      ORDER BY total_pnl DESC
      LIMIT $1`,
      [limit]
    );
    return rows.map(r => ({
      ...r,
      win_rate: r.total_trades > 0 ? ((parseInt(r.wins) / parseInt(r.total_trades)) * 100).toFixed(1) : 0
    }));
  }

  async awardBadge(userId, badgeName, description = '') {
    const id = crypto.randomUUID();
    await pool.query(
      `INSERT INTO badges (id, user_id, badge_name, description)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT DO NOTHING`,
      [id, userId, badgeName, description]
    );
    return { badgeName, description };
  }

  async getBadges(userId) {
    return query(
      `SELECT badge_name, description, earned_at FROM badges WHERE user_id = $1 ORDER BY earned_at DESC`,
      [userId]
    );
  }

  async checkAndAwardMilestoneBadges(userId) {
    const stats = await this.queryUserStats(userId);
    const badges = [];

    if (stats.total_trades >= 10 && stats.total_trades < 25) {
      badges.push(await this.awardBadge(userId, 'Consistent Trader', 'Completed 10 journal entries'));
    } else if (stats.total_trades >= 25) {
      badges.push(await this.awardBadge(userId, 'Veteran', 'Completed 25 journal entries'));
    }

    const winRate = stats.total_trades > 0 ? ((parseInt(stats.winning_trades) / parseInt(stats.total_trades)) * 100) : 0;

    if (stats.total_pnl > 0 && stats.winning_trades >= 5) {
      badges.push(await this.awardBadge(userId, 'Profit Maker', '5 winning trades with positive total PnL'));
    }

    if (winRate >= 70 && stats.total_trades >= 10) {
      badges.push(await this.awardBadge(userId, 'High Precision', '70%+ win rate with 10+ trades'));
    }

    return badges;
  }

  async createSharedSetup({ userId, journalId, symbol, position, pnl, notes }) {
    const id = crypto.randomUUID();
    const share_token = crypto.randomBytes(24).toString('hex');
    const res = await pool.query(
      `INSERT INTO shared_setups (id, user_id, journal_id, symbol, position, pnl, notes, share_token)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [id, userId, journalId || null, symbol, position, pnl, notes, share_token]
    );
    return res.rows[0];
  }

  async getSharedSetups(limit = 50) {
    return query(
      `SELECT s.*, u.discord_id, u.tier,
        CASE WHEN j.pnl > 0 THEN 'winning' WHEN j.pnl < 0 THEN 'losing' ELSE 'neutral' END AS result
      FROM shared_setups s
      JOIN users u ON u.id = s.user_id
      LEFT JOIN journals j ON j.id = s.journal_id
      ORDER BY s.shared_at DESC
      LIMIT $1`,
      [limit]
    );
  }

  async getUserSharedSetups(userId) {
    return query(
      `SELECT * FROM shared_setups WHERE user_id = $1 ORDER BY shared_at DESC`,
      [userId]
    );
  }

  // ----------------------------------------------------------------------
  // 12. Alert Rules & Evaluation
  // ----------------------------------------------------------------------
  async createAlertRule(userId, { rule_type, limit_value, period = 'daily', condition_json = {}, is_active = true }) {
    const rows = await query(
      `INSERT INTO alert_rules (user_id, rule_type, limit_value, period, condition_json, is_active)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6) RETURNING *`,
      [userId, rule_type, limit_value, period, JSON.stringify(condition_json), is_active]
    );
    return rows[0];
  }

  async getUserAlertRules(userId) {
    const rows = await query(
      `SELECT * FROM alert_rules WHERE user_id = $1 AND is_active = true ORDER BY created_at DESC`,
      [userId]
    );
    return rows;
  }

  async updateAlertRule(ruleId, userId, updates) {
    const { condition_json, is_active } = updates;
    const setFields = [];
    const values = [];
    let idx = 1;

    if (condition_json !== undefined) {
      setFields.push(`condition_json = $${idx++}::jsonb`);
      values.push(JSON.stringify(condition_json));
    }
    if (is_active !== undefined) {
      setFields.push(`is_active = $${idx++}`);
      values.push(is_active);
    }

    if (setFields.length === 0) return null;

    values.push(ruleId, userId);
    const sql = `UPDATE alert_rules SET ${setFields.join(', ')}, created_at = now() WHERE id = $${idx} AND user_id = $${idx + 1} RETURNING *`;
    const rows = await query(sql, values);
    return rows[0] || null;
  }

  async deleteAlertRule(ruleId, userId) {
    const { rowCount } = await query(
      'DELETE FROM alert_rules WHERE id = $1 AND user_id = $2',
      [ruleId, userId]
    );
    return rowCount > 0;
  }

  async getAlertHistory(userId, limit = 50) {
    const rows = await query(
      `SELECT * FROM alert_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`,
      [userId, limit]
    );
    return rows;
  }

  async evaluateAlerts(userId, journal) {
    const rules = await this.getUserAlertRules(userId);
    if (rules.length === 0) return [];

    const today = new Date().toISOString().slice(0, 10);
    const fired = [];

    // Daily PnL and drawdown baseline for daily-scoped rules.
    const dailyRows = await query(
      `SELECT COALESCE(SUM(pnl), 0) AS day_pnl, COUNT(*) AS day_count
       FROM journals
       WHERE user_id = $1
         AND created_at >= $2::timestamptz
         AND created_at <= $3::timestamptz`,
      [userId, `${today}T00:00:00.000Z`, `${today}T23:59:59.999Z`]
    );

    const dayPnl = Number(dailyRows[0]?.day_pnl) || 0;
    const dayCount = Number(dailyRows[0]?.day_count) || 0;

    for (const rule of rules) {
      const type = rule.rule_type;

      if (type === 'daily_drawdown') {
        const balance = Number(journal.account_balance_at_trade) || 0;
        const limitPct = Number(rule.condition_json?.daily_loss_limit ?? rule.limit_value) || 10;
        if (balance > 0 && dayPnl < -balance * (limitPct / 100)) {
          const dedupeKey = `daily_drawdown:${today}`;
          const inserted = await query(
            `INSERT INTO alert_history (id, user_id, rule_id, alert_type, message, severity, dedupe_key)
             VALUES (gen_random_uuid(), $1, $2, 'daily_drawdown', $3, 'warning', $4)
             ON CONFLICT (user_id, dedupe_key) DO NOTHING
             RETURNING id`,
            [userId, rule.id,
             `Daily drawdown limit ${limitPct}% exceeded (P&L ${Math.round(dayPnl)})`,
             dedupeKey]
          );
          if (inserted.length > 0) {
            fired.push({ type, rule_id: rule.id, message: `Daily drawdown limit ${limitPct}% exceeded (P&L ${Math.round(dayPnl)})` });
          }
        }
      }

      if (type === 'target_profit') {
        const target = Number(rule.condition_json?.target_profit ?? rule.limit_value) || 0;
        if (target > 0 && dayPnl >= target) {
          const dedupeKey = `target_profit:${today}`;
          const inserted = await query(
            `INSERT INTO alert_history (id, user_id, rule_id, alert_type, message, severity, dedupe_key)
             VALUES (gen_random_uuid(), $1, $2, 'target_profit', $3, 'success', $4)
             ON CONFLICT (user_id, dedupe_key) DO NOTHING
             RETURNING id`,
            [userId, rule.id,
             `Daily target profit reached: P&L Rp ${Math.round(dayPnl)} (target Rp ${Math.round(target)})`,
             dedupeKey]
          );
          if (inserted.length > 0) {
            fired.push({ type, rule_id: rule.id, message: `Daily target profit reached (P&L Rp ${Math.round(dayPnl)} >= Rp ${Math.round(target)})` });
          }
        }
      }

      if (type === 'max_drawdown') {
        const limitPct = Number(rule.condition_json?.max_drawdown_limit ?? rule.limit_value) || 10;
        const ddRows = await query(
          `WITH running AS (
             SELECT created_at, id, SUM(pnl) OVER (ORDER BY created_at, id) AS cum
             FROM journals WHERE user_id = $1
           ),
           marks AS (
             SELECT created_at, id, cum,
                    MAX(cum) OVER (ORDER BY created_at, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS peak
             FROM running
           )
           SELECT MIN(cum - peak) AS max_dd FROM marks`,
          [userId]
        );
        const maxDd = Math.abs(Number(ddRows[0]?.max_dd) || 0);
        if (maxDd >= limitPct) {
          const dedupeKey = `max_drawdown:${today}`;
          const inserted = await query(
            `INSERT INTO alert_history (id, user_id, rule_id, alert_type, message, severity, dedupe_key)
             VALUES (gen_random_uuid(), $1, $2, 'max_drawdown', $3, 'critical', $4)
             ON CONFLICT (user_id, dedupe_key) DO NOTHING
             RETURNING id`,
            [userId, rule.id,
             `Max drawdown breach: ${Math.round(maxDd)} (limit ${limitPct})`,
             dedupeKey]
          );
          if (inserted.length > 0) {
            fired.push({ type, rule_id: rule.id, message: `Max drawdown breach: ${Math.round(maxDd)} (limit ${limitPct})` });
          }
        }
      }

      if (type === 'trade_close') {
        const minPnl = rule.condition_json?.min_pnl != null ? Number(rule.condition_json?.min_pnl) : null;
        const shouldFire = minPnl === null || Number(journal.pnl) <= minPnl;
        if (shouldFire) {
          const dedupeKey = `trade_close:${journal.id}`;
          const inserted = await query(
            `INSERT INTO alert_history (id, user_id, rule_id, alert_type, message, severity, dedupe_key)
             VALUES (gen_random_uuid(), $1, $2, 'trade_close', $3, 'info', $4)
             ON CONFLICT (user_id, dedupe_key) DO NOTHING
             RETURNING id`,
            [userId, rule.id,
             `Trade closed: ${journal.symbol} ${journal.position} P&L Rp ${Math.round(journal.pnl)}`,
             dedupeKey]
          );
          if (inserted.length > 0) {
            fired.push({ type, rule_id: rule.id, message: `Trade closed: ${journal.symbol} ${journal.position} P&L Rp ${Math.round(journal.pnl)}` });
          }
        }
      }

      if (type === 'session_start' || type === 'session_end') {
        const dedupeKey = `${type}:${journal.id}`;
        const inserted = await query(
          `INSERT INTO alert_history (id, user_id, rule_id, alert_type, message, severity, dedupe_key)
           VALUES (gen_random_uuid(), $1, $2, $3, $4, 'info', $5)
           ON CONFLICT (user_id, dedupe_key) DO NOTHING
           RETURNING id`,
          [userId, rule.id, type,
           `${type} for ${journal.symbol} ${journal.position}`,
           dedupeKey]
        );
        if (inserted.length > 0) {
          fired.push({ type, rule_id: rule.id, message: `${type} for ${journal.symbol} ${journal.position}` });
        }
      }

      if (type === 'price') {
        // Price alert: fires when price crosses above/below threshold
        // Uses entry_price or exit_price from the journal
        const direction = rule.condition_json?.direction || 'above';
        const threshold = Number(rule.condition_json?.price ?? rule.limit_value) || 0;
        const journalPrice = Number(journal.exit_price ?? journal.entry_price ?? 0);
        const shouldFire = direction === 'below'
          ? journalPrice <= threshold
          : journalPrice >= threshold;
        if (shouldFire && threshold > 0) {
          const dedupeKey = `price:${journal.id}`;
          const inserted = await query(
            `INSERT INTO alert_history (id, user_id, rule_id, alert_type, message, severity, dedupe_key)
             VALUES (gen_random_uuid(), $1, $2, 'price', $3, 'info', $4)
             ON CONFLICT (user_id, dedupe_key) DO NOTHING
             RETURNING id`,
            [userId, rule.id,
             `${direction === 'below' ? 'Crossed below' : 'Reached'} price: ${journal.symbol} ${journalPrice} (target ${threshold})`,
             dedupeKey]
          );
          if (inserted.length > 0) {
            fired.push({ type, rule_id: rule.id, message: `Price alert: ${journal.symbol} ${journalPrice} ${direction} ${threshold}` });
          }
        }
      }

      if (type === 'account') {
        // Account alert: balance/equity/margin/free_margin threshold
        const metric = rule.condition_json?.metric || 'balance';
        const threshold = Number(rule.condition_json?.threshold ?? rule.limit_value) || 0;
        const balance = Number(journal.account_balance_at_trade) || 0;
        const shouldFire = metric === 'below' ? balance <= threshold : balance >= threshold;
        if (shouldFire && threshold > 0) {
          const dedupeKey = `account:${journal.id}`;
          const inserted = await query(
            `INSERT INTO alert_history (id, user_id, rule_id, alert_type, message, severity, dedupe_key)
             VALUES (gen_random_uuid(), $1, $2, 'account', $3, 'warning', $4)
             ON CONFLICT (user_id, dedupe_key) DO NOTHING
             RETURNING id`,
            [userId, rule.id,
             `Account ${metric} ${balance} (threshold ${threshold})`,
             dedupeKey]
          );
          if (inserted.length > 0) {
            fired.push({ type, rule_id: rule.id, message: `Account alert: ${metric} ${balance} (threshold ${threshold})` });
          }
        }
      }

      if (type === 'prop_firm') {
        // Prop firm alert: daily loss, max loss, profit target, equity floor
        const pLimit = Number(rule.condition_json?.max_daily_loss ?? rule.limit_value) || 0;
        const pPnl = dayPnl;
        if (pLimit > 0 && pPnl <= -pLimit) {
          const dedupeKey = `prop_firm:${today}`;
          const inserted = await query(
            `INSERT INTO alert_history (id, user_id, rule_id, alert_type, message, severity, dedupe_key)
             VALUES (gen_random_uuid(), $1, $2, 'prop_firm', $3, 'critical', $4)
             ON CONFLICT (user_id, dedupe_key) DO NOTHING
             RETURNING id`,
            [userId, rule.id,
             `Prop firm daily loss breach: Rp ${Math.round(pPnl)} (limit Rp ${Math.round(-pLimit)})`,
             dedupeKey]
          );
          if (inserted.length > 0) {
            fired.push({ type, rule_id: rule.id, message: `Prop firm daily loss breach: Rp ${Math.round(pPnl)}` });
          }
        }
      }
    }

    return fired;
  }

  async getAnalyticsMetrics(userId, range = '30') {
    const days = parseInt(range, 10) === 0 ? 0 : (parseInt(range, 10) || 30);
    const since = new Date();
    since.setDate(since.getDate() - days);

    const trades = await query(
      `SELECT id, symbol, position, entry_time, exit_time, pnl, emotion
       FROM journals
       WHERE user_id = $1 AND exit_time >= $2
       ORDER BY exit_time ASC`,
      [userId, since]
    );

    const results = trades.map((t) => {
      const pnl = Number(t.pnl) || 0;
      const win = pnl > 0;
      const loss = pnl < 0;
      const equity = win ? (pnl / Math.abs(pnl)) * 2 - 1 : -1;
      return { ...t, pnl, win, loss, equity };
    });

    const wins = results.filter((t) => t.win);
    const losses = results.filter((t) => t.loss);
    const totalPnl = results.reduce((s, t) => s + t.pnl, 0);
    const winSum = wins.reduce((s, t) => s + t.pnl, 0);
    const lossSum = losses.reduce((s, t) => s + t.pnl, 0);
    const grossProfit = winSum;
    const grossLoss = Math.abs(lossSum);
    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : (grossProfit > 0 ? Infinity : 0);

    const avgWin = wins.length > 0 ? winSum / wins.length : 0;
    const avgLoss = losses.length > 0 ? lossSum / losses.length : 0;
    const winRate = results.length > 0 ? (wins.length / results.length) * 100 : 0;
    const expectancy = results.length > 0 ? totalPnl / results.length : 0;

    const sorted = [...results].sort((a, b) => a.pnl - b.pnl);
    const median = (arr) => {
      if (arr.length === 0) return 0;
      const mid = Math.floor(arr.length / 2);
      return arr.length % 2 === 0 ? (arr[mid - 1] + arr[mid]) / 2 : arr[mid];
    };
    const pnlSorted = sorted.map((t) => t.pnl);

    // Sharpe ratio: per-trade return vs risk-free
    const returns = results.map((t) => t.equity);
    const mean = returns.reduce((s, r) => s + r, 0) / (returns.length || 1);
    const variance = returns.length > 1
      ? returns.reduce((s, r) => s + Math.pow(r - mean, 2), 0) / (returns.length - 1)
      : 0;
    const stdDev = Math.sqrt(variance);
    const sharpe = stdDev > 0 ? (mean / stdDev) * Math.sqrt(252) : 0;

    return {
      range: parseInt(range, 10) === 0 ? 0 : (parseInt(range, 10) || 30),
      total_trades: results.length,
      winning_trades: wins.length,
      losing_trades: losses.length,
      total_pnl: totalPnl,
      avg_pnl: results.length > 0 ? totalPnl / results.length : 0,
      best_trade: results.length > 0 ? Math.max(...results.map((t) => t.pnl)) : 0,
      worst_trade: results.length > 0 ? Math.min(...results.map((t) => t.pnl)) : 0,
      win_rate: winRate,
      profit_factor: profitFactor,
      expectancy: expectancy,
      avg_win: avgWin,
      avg_loss: avgLoss,
      median_pnl: median(pnlSorted),
      sharpe_ratio: sharpe,
      std_dev: stdDev,
      equity_curve: results.map((t) => ({
        date: new Date(t.exit_time).toISOString().slice(0, 10),
        pnl: t.pnl,
      })),
      trades: results.map((t) => ({
        id: t.id,
        symbol: t.symbol,
        position: t.position,
        pnl: t.pnl,
        date: new Date(t.exit_time).toISOString().slice(0, 10),
        emotion: t.emotion,
      })),
      pnl_calendar: (() => {
        const calendar = {};
        results.forEach((t) => {
          const date = new Date(t.exit_time).toISOString().slice(0, 10);
          calendar[date] = (calendar[date] || 0) + t.pnl;
        });
        return Object.entries(calendar).map(([date, total]) => ({ date, total }));
      })(),
      symbol_metrics: (() => {
        const bySymbol = {};
        results.forEach((t) => {
          if (!bySymbol[t.symbol]) bySymbol[t.symbol] = { symbol: t.symbol, trades: 0, pnl: 0, wins: 0, losses: 0 };
          const s = bySymbol[t.symbol];
          s.trades++;
          s.pnl += t.pnl;
          if (t.pnl > 0) s.wins++;
          else if (t.pnl < 0) s.losses++;
        });
        return Object.values(bySymbol);
      })(),
      session_performance: (() => {
        const bySession = {};
        const sessionFor = (dt) => {
          const h = new Date(dt).getHours();
          if (h >= 6 && h < 12) return 'Asian';
          if (h >= 12 && h < 18) return 'London';
          if (h >= 18 && h < 24) return 'New York';
          return 'Tokyo';
        };
        results.forEach((t) => {
          const s = sessionFor(t.exit_time);
          if (!bySession[s]) bySession[s] = { session: s, trades: 0, pnl: 0, wins: 0, losses: 0 };
          const d = bySession[s];
          d.trades++;
          d.pnl += t.pnl;
          if (t.pnl > 0) d.wins++;
          else if (t.pnl < 0) d.losses++;
        });
        return Object.values(bySession);
      })(),
    };
  }

  async query(text, params = []) {
    const res = await pool.query(text, params);
    return res.rows;
  }

  async getWaveScore(journal) {
    const rawPillars = {
      entry: Math.min(100, Math.max(0, 50 + (journal.risk_pct || 0) * 10)),
      exit: Math.min(100, Math.max(0, 50 + (journal.take_profit || 0) * 10)),
      risk: Math.min(100, Math.max(0, 100 - (journal.breach_detected ? 50 : 0) - (journal.risk_pct || 0) * 5)),
      psychology: journal.emotion === 'Neutral' ? 80 : 40,
      consistency: journal.pnl > 0 ? 70 : 40,
    };
    const pillars = {};
    for (const [key, value] of Object.entries(rawPillars)) {
      pillars[key] = { score: value };
    }
    const score = Object.values(pillars).reduce((sum, p) => sum + p.score, 0) / 5;
    return { score: Math.round(score * 10) / 10, pillars };
  }

  async getInsightRevealStatus(userId, weekStart) {
    const rows = await this.query(
      'SELECT COUNT(*) AS count FROM insight_reveals WHERE user_id = $1 AND week_start = $2',
      [userId, weekStart]
    );
    return Number(rows[0]?.count) || 0;
  }

  async recordInsightReveal(userId, weekStart) {
    // Get current count to determine the next slot
    const rows = await this.query(
      'SELECT COUNT(*) AS count FROM insight_reveals WHERE user_id = $1 AND week_start = $2',
      [userId, weekStart]
    );
    const count = Number(rows[0]?.count) || 0;
    const slot = count + 1;
    
    await this.query(
      `INSERT INTO insight_reveals (user_id, week_start, slot) VALUES ($1, $2, $3)
       ON CONFLICT (user_id, week_start, slot) DO NOTHING`,
      [userId, weekStart, slot]
    );
    return true;
  }

  async queryRiskStats(userId) {
    const rows = await this.query(
      `SELECT
         COUNT(*)::int AS total_trades,
         COALESCE(SUM(CASE WHEN breach_detected THEN 1 ELSE 0 END), 0)::int AS breaches,
         COALESCE(SUM(projected_pnl), 0)::numeric AS total_projected_pnl,
         COALESCE(AVG(risk_pct), 0)::numeric AS avg_risk_pct,
         COALESCE(MAX(projected_pnl), 0)::numeric AS best_projected,
         COALESCE(MIN(projected_pnl), 0)::numeric AS worst_projected
       FROM journals
       WHERE user_id = $1`,
      [userId]
    );
    const r = rows[0] || {};
    return {
      total_trades: Number(r.total_trades || 0),
      breaches: Number(r.breaches || 0),
      total_projected_pnl: Number(r.total_projected_pnl || 0),
      avg_risk_pct: Number(r.avg_risk_pct || 0),
      best_projected: Number(r.best_projected || 0),
      worst_projected: Number(r.worst_projected || 0)
    };
  }

  async exportJournals(userId, range = '30') {
    const days = parseInt(range, 10) === 0 ? 0 : (parseInt(range, 10) || 30);
    const since = new Date();
    since.setDate(since.getDate() - days);
    return await this.query(
      `SELECT id, symbol, position, entry_time, exit_time, pnl, emotion, notes,
              stop_loss, take_profit, risk_pct, position_size,
              account_balance_at_trade, projected_pnl, breach_detected,
              entry_price, created_at
       FROM journals
       WHERE user_id = $1 AND created_at >= $2
       ORDER BY exit_time DESC NULLS LAST`,
      [userId, since]
    );
  }

  async createDailyJournal({ user_id, symbol, position, pnl, emotion, notes, account_balance_at_trade, entry_time, exit_time }) {
    const id = crypto.randomUUID();
    const ts = now();
    const res = await this.query(
      `INSERT INTO journals (id, user_id, symbol, position, entry_time, exit_time, pnl,
                             emotion, notes, account_balance_at_trade, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [id, user_id, symbol, position, entry_time || ts, exit_time || ts, pnl || 0,
       emotion || 'Neutral', notes || '', account_balance_at_trade || 0, ts, ts]
    );
    return this._hydrateJournal(res.rows[0]);
  }

  async findJournalImport(userId, externalId) {
    const rows = await this.query(
      'SELECT id FROM journals WHERE user_id = $1 AND notes LIKE $2 LIMIT 1',
      [userId, `%import:${externalId}%`]
    );
    return rows[0] || null;
  }

  async recordJournalImport(userId, externalId) {
    return { recorded: true };
  }

  async getJournalsWithBreachCheck(userId, range = '30') {
    return await this.exportJournals(userId, range);
  }

  async getSharedSetupByToken(token) {
    const rows = await this.query(
      `SELECT ss.*, u.email as owner_email
       FROM shared_setups ss
       JOIN users u ON u.id = ss.user_id
       WHERE ss.share_token = $1
       LIMIT 1`,
      [token]
    );
    return rows[0] || null;
  }
}

const db = new Db();
module.exports = { db, pool };
