-- HunterTrades Database Setup Script
-- Run this in pgAdmin Query Tool or psql client

-- Step 1: Create database
CREATE DATABASE huntertrades;

-- Step 2: Create user with password (using variable)
CREATE USER huntertrades WITH PASSWORD :'DB_PASSWORD';

-- Step 3: Grant privileges
GRANT ALL PRIVILEGES ON DATABASE huntertrades TO huntertrades;

-- Step 4: Connect to database
\c huntertrades

-- Step 5: Grant schema access
GRANT ALL ON SCHEMA public TO huntertrades;

-- Step 6: Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Step 7: Create all tables (from schema.sql)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    discord_id VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255),
    tier INT DEFAULT 0,
    subscription_status VARCHAR(20) DEFAULT 'inactive',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS journals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    symbol VARCHAR(20) NOT NULL,
    position VARCHAR(10) NOT NULL CHECK (position IN ('LONG', 'SHORT')),
    entry_time TIMESTAMP WITH TIME ZONE NOT NULL,
    exit_time TIMESTAMP WITH TIME ZONE,
    pnl DECIMAL(12,2) DEFAULT 0.00,
    emotion VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS screenshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journal_id UUID NOT NULL REFERENCES journals(id) ON DELETE CASCADE,
    type VARCHAR(10) NOT NULL CHECK (type IN ('entry', 'exit')),
    url VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ai_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journal_id UUID NOT NULL REFERENCES journals(id) ON DELETE CASCADE,
    review_text TEXT NOT NULL,
    score INT NOT NULL CHECK (score BETWEEN 0 AND 100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS env_config (
    key VARCHAR(100) PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_journals_user_id ON journals(user_id);
CREATE INDEX IF NOT EXISTS idx_journals_entry_time ON journals(entry_time DESC);
CREATE INDEX IF NOT EXISTS idx_screenshots_journal_id ON screenshots(journal_id);
CREATE INDEX IF NOT EXISTS idx_ai_reviews_journal_id ON ai_reviews(journal_id);
CREATE INDEX IF NOT EXISTS idx_ai_reviews_created_at ON ai_reviews(created_at DESC);

-- Seed data
INSERT INTO env_config (key, value) VALUES
    ('DISCORD_SERVER_ID', '123456789012345678'),
    ('DISCORD_CLIENT_ID', 'hunter_trades_client_id'),
    ('XENDIT_PUBLIC_KEY', 'xnd_public_test_key'),
    ('AI_COACH_FREE_LIMIT_WEEKLY', '1'),
    ('FEATURE_FLAG_UNLIMITED_AI', 'true')
ON CONFLICT (key) DO NOTHING;

-- Additional tables for risk management & deployment
CREATE TABLE IF NOT EXISTS prop_firm_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rule_type VARCHAR(50) NOT NULL,
    limit_value NUMERIC(12,2) NOT NULL,
    period VARCHAR(20) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_rule_progress (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    period_start DATE NOT NULL,
    current_loss NUMERIC(12,2) DEFAULT 0,
    current_drawdown NUMERIC(12,2) DEFAULT 0,
    PRIMARY KEY (user_id, period_start)
);

CREATE TABLE IF NOT EXISTS funding (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    phase VARCHAR(20) NOT NULL,
    target_pct NUMERIC(5,2) NOT NULL DEFAULT 10.00,
    current_pct NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    start_balance NUMERIC(12,2) NOT NULL DEFAULT 0,
    is_funded BOOLEAN DEFAULT false,
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    detail TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Done!
\echo 'Database setup completed successfully.'