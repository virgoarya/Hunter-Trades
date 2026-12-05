# Hunter Trades – Database Setup Prompt

**Untuk:** Subagent / LLM / Kontraktor yang menangani tugas pengaturan PostgreSQL  
**Target:** Aplikasi Hunter Trades (Trading Journal + AI Coach + OAuth Discord + Push + Risk Management)

---

## 1. Tujuan
Menyiapkan database PostgreSQL lokal agar backend aplikasi Hunter Trades dapat berjalan tanpa error koneksi. Pastikan database, user, tabel, index, dan seed data sudah siap.

---

## 2. Spesifikasi Database
| Komponen | Nilai |
|----------|-------|
| Database | `huntertrades` |
| User | `huntertrades` |
| Password | `Metal485995@` |
| Host | `localhost` |
| Port | `5432` |

---

## 3. Langkah Kerja
1. Koneksi ke PostgreSQL di `localhost:5432`
2. Buat database `huntertrades` jika belum ada
3. Buat user `huntertrades` dengan password `Metal485995@`
4. Berikan privilege `ALL` kepada user tersebut
5. Jalankan seluruh SQL schema yang diberikan
6. Verifikasi keberadaan tabel & data `env_config`

---

## 4. SQL Schema & Seed Data

```sql
-- Step 1: Create database
CREATE DATABASE huntertrades;

-- Step 2: Create user
CREATE USER huntertrades WITH PASSWORD :'DB_PASSWORD';

-- Step 3: Grant privileges
GRANT ALL PRIVILEGES ON DATABASE huntertrades TO huntertrades;

-- Step 4: Connect to database
\c huntertrades

-- Step 5: Grant schema access
GRANT ALL ON SCHEMA public TO huntertrades;

-- Step 6: Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Step 7: User Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    discord_id VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255),
    tier INT DEFAULT 0,
    subscription_status VARCHAR(20) DEFAULT 'inactive',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Step 8: Journals Table
CREATE TABLE journals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    symbol VARCHAR(20) NOT NULL,
    position VARCHAR(10) NOT NULL CHECK (position IN ('LONG', 'SHORT')),
    entry_time TIMESTAMPTZ NOT NULL,
    exit_time TIMESTAMPTZ,
    pnl DECIMAL(12,2) DEFAULT 0.00,
    emotion VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Step 9: Screenshots Table
CREATE TABLE screenshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journal_id UUID NOT NULL REFERENCES journals(id) ON DELETE CASCADE,
    type VARCHAR(10) NOT NULL CHECK (type IN ('entry', 'exit')),
    url VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Step 10: AI Reviews Table
CREATE TABLE ai_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journal_id UUID NOT NULL REFERENCES journals(id) ON DELETE CASCADE,
    review_text TEXT NOT NULL,
    score INT NOT NULL CHECK (score BETWEEN 0 AND 100),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Step 11: Env Config Table
CREATE TABLE env_config (
    key VARCHAR(100) PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Step 12: Audit Log Table
CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    detail TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Step 13: Funding Table
CREATE TABLE funding (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    phase VARCHAR(20) NOT NULL,
    target_pct NUMERIC(5,2) DEFAULT 10.00,
    current_pct NUMERIC(5,2) DEFAULT 0.00,
    start_balance NUMERIC(12,2) DEFAULT 0,
    is_funded BOOLEAN DEFAULT false,
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Step 14: Prop Firm Rules Table
CREATE TABLE prop_firm_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rule_type VARCHAR(50) NOT NULL,
    limit_value NUMERIC(12,2) NOT NULL,
    period VARCHAR(20) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Step 15: User Rule Progress Table
CREATE TABLE user_rule_progress (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    period_start DATE NOT NULL,
    current_loss NUMERIC(12,2) DEFAULT 0,
    current_drawdown NUMERIC(12,2) DEFAULT 0,
    PRIMARY KEY (user_id, period_start)
);

-- Step 16: Indexes
CREATE INDEX idx_journals_user_id ON journals(user_id);
CREATE INDEX idx_journals_entry_time ON journals(entry_time DESC);
CREATE INDEX idx_screenshots_journal_id ON screenshots(journal_id);
CREATE INDEX idx_ai_reviews_journal_id ON ai_reviews(journal_id);
CREATE INDEX idx_ai_reviews_created_at ON ai_reviews(created_at DESC);

-- Step 17: Seed Data
INSERT INTO env_config (key, value) VALUES
    ('DISCORD_SERVER_ID', '123456789012345678'),
    ('DISCORD_CLIENT_ID', 'hunter_trades_client_id'),
    ('XENDIT_PUBLIC_KEY', 'xnd_public_test_key'),
    ('AI_COACH_FREE_LIMIT_WEEKLY', '1'),
    ('FEATURE_FLAG_UNLIMITED_AI', 'true')
ON CONFLICT (key) DO NOTHING;

-- Success verification
\echo '✅ Database setup completed successfully!';
```

---

## 5. Output yang Diharapkan
- Konfirmasi bahwa database, user, tabel, dan seed data berhasil dibuat
- Daftar tabel yang berhasil dibuat
- Pesan error (jika terjadi) + solusi singkat

---

## 6. Constraint
- ❌ Jangan ubah kode aplikasi (`backend/`, `frontend/`)
- ✅ Gunakan hanya kredensial & skema yang disebutkan di atas
- ✅ Pastikan skema idempoten (bisa dijalankan ulang tanpa error)
- 📤 Lapor hasil aktual dari database, jangan dugaan

---

## 7. Cara Menggunakan
1. Simpan konten di bawah ini sebagai `setup-db-prompt.md`
2. Ajukan ke subagent/LLM yang ditugaskan
3. Pastikan agen memiliki akses ke PostgreSQL lokal & terminal yang dapat eksekusi SQL
4. Setelah database siap, jalankan backend:
   ```bash
   cd D:\HUNTER TRADES\backend
   node src/server.js
   ```
5. Verifikasi: `curl http://localhost:3000/api/health` → harap mereturn JSON healthy

---

*Prompt ini dibuat untuk proyek Hunter Trades. Silakan sesuaikan jika terjadi perubahan environment atau konfigurasi.*
