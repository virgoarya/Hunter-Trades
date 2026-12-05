-- HunterTrades Journal Database Schema (PostgreSQL)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    discord_id VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255),
    tier INT DEFAULT 0,
    subscription_status VARCHAR(20) DEFAULT 'inactive', -- 'inactive' | 'active' | 'cancelled'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Journals Table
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

-- 3. Screenshots Table
CREATE TABLE IF NOT EXISTS screenshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journal_id UUID NOT NULL REFERENCES journals(id) ON DELETE CASCADE,
    type VARCHAR(10) NOT NULL CHECK (type IN ('entry', 'exit')),
    url VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. AI Reviews Table
CREATE TABLE IF NOT EXISTS ai_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journal_id UUID NOT NULL REFERENCES journals(id) ON DELETE CASCADE,
    review_text TEXT NOT NULL,
    score INT NOT NULL CHECK (score BETWEEN 0 AND 100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Env Config Table
CREATE TABLE IF NOT EXISTS env_config (
    key VARCHAR(100) PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_journals_user_id ON journals(user_id);
CREATE INDEX IF NOT EXISTS idx_journals_entry_time ON journals(entry_time DESC);
CREATE INDEX IF NOT EXISTS idx_screenshots_journal_id ON screenshots(journal_id);
CREATE INDEX IF NOT EXISTS idx_ai_reviews_journal_id ON ai_reviews(journal_id);
CREATE INDEX IF NOT EXISTS idx_ai_reviews_created_at ON ai_reviews(created_at DESC);

-- Initial Seed Data
INSERT INTO env_config (key, value) VALUES
    ('DISCORD_SERVER_ID', '123456789012345678'),
    ('DISCORD_CLIENT_ID', 'hunter_trades_client_id'),
    ('XENDIT_PUBLIC_KEY', 'xnd_public_test_key'),
    ('AI_COACH_FREE_LIMIT_WEEKLY', '1'),
    ('FEATURE_FLAG_UNLIMITED_AI', 'true')
ON CONFLICT (key) DO NOTHING;
