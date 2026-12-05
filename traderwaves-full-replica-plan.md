# Hunter Trades - Plan Implementasi Perbaikan

## Ringkasan

Review lengkap codebase (66 file, ~8.374 baris) + verifikasi live. Baseline: `npm test` 25/25 pass, build OK.

Status per temuan sudah terverifikasi langsung ke source/kode, bukan hanya dari scout review.

---

## Fase 1 - Kritis (perbaikan segera)

### 1.1 Tabel `prop_firm_rules` belum ada di schema
- **File**: `backend/src/db.js:1004-1087` (getActiveRules, getRuleById, createRule, updateRule, deleteRule)
- **Symptom**: Semua `/api/admin/rules/*` dan `/api/journals/rules/:userId` → 500 `relation "prop_firm_rules" does not exist`
- **Root cause**: `ensureSchema` (db.js:20-235) tidak membuat tabel ini
- **Fix**: Tambahkan `CREATE TABLE IF NOT EXISTS prop_firm_rules (...)` di `ensureSchema`
- **Terkait**: `routes/journals.js:355` memanggil `db.getActiveRules()` di `GET /rules/:userId`

### 1.2 `server.js` tidak import `db`
- **File**: `backend/src/server.js:58-69`
- **Symptom**: `GET /api/risk/stats` → 500 `db is not defined` (terbuksi live)
- **Root cause**: tidak ada `require('./db')`
- **Fix**: `const { db } = require('./db')` di atas route

### 1.3 Route shadowing di `journals.js`
- **File**: `backend/src/routes/journals.js:126` (`router.get('/:id')`)
- **Symptom**: `GET /api/journals/breaches` → 500 `invalid input syntax for type uuid: "breaches"` (terbuksi live)
- **Root cause**: `/:id` terdaftar sebelum `/breaches`, `/funding/status`, `/rules/:userId`
- **Fix**: Pindahkan `router.get('/:id', ...)` ke paling akhir setelah semua static routes, dan ubah route yang menunggu data untuk auth user via `req.user.id` (bukan `:userId` dari URL)
- **Catatan**: `journals.js:352` menghitung `db.getUserProgress(userId)` dari URL param → harus `req.user.id`

### 1.4 `updateUser` SQL injection
- **File**: `backend/src/db.js:296-303`
- **Symptom**: interpolation string `WHERE id = '${id}'`
- **Root cause**: build query dengan template literal
- **Fix**: parameterized query dengan `SET k = $1, ...` + array values
- **Pemanggil**: journals.js:212, subscription.js:27/87, tiers.js:68 (semua nilainya internal, tapi harus dinilai ulang untuk keamanan)

### 1.5 Schema mismatch `user_rule_progress`
- **File**: `backend/src/db.js:122-132` vs `db.js:1029-1041`
- **Symptom**: `POST /api/journals/rules/progress` → 500 `column "id" of relation "user_rule_progress" does not exist` (terbuksi live)
- **Root cause**: table tidak punya `id`/`created_at` tapi insert menyertakan keduanya
- **Fix**: hapus `id, created_at` dari INSERT, atau tambahkan kolom dengan `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`
- **Pemanggil**: journals.js:417 (`/rules/progress`), journals.js:480 (`/funding/progress`)

## Fase 2 - Tinggi

### 2.1 `shared_setups` butuh `uuid-ossp`
- **File**: `backend/src/db.js:106`
- **Symptom**: fresh bootstrap bisa gagal saat `CREATE TABLE shared_setups` (karena `uuid_generate_v4()` tanpa `CREATE EXTENSION`)
- **Root cause**: tidak ada `CREATE EXTENSION IF NOT EXISTS "uuid-ossp"` di `ensureSchema`
- **Fix**: tambahkan di awal `ensureSchema`
- **Catatan**: `ensureSchema` satu multi-statement `client.query`, sehingga satu error membatalkan semua migrasi berikutnya (db.js:237 hanya log)

### 2.2 `getInsightRevealStatus` bukan 3/minggu
- **File**: `backend/src/db.js:1270-1277`
- **Symptom**: kode `seen_at >= now() - interval '24 hours'` → user bisa reveal 3 insight per hari, bukan per minggu
- **Root cause**: salah filter
- **Fix**: pakai `WHERE user_id = $1 AND week_start = $2` saja (tanpa `seen_at`)
- **Pemanggil**: analytics.js:175-213

### 2.3 Tier confusion (loyalty vs subscription)
- **File**: `backend/src/routes/journals.js:203`, `backend/src/routes/tradingPlan.js:19/46`
- **Symptom**: menulis journal increment `tier` (loyalty); `trading-plans` gate `tier < 1` (seolah Pro). Free user bisa unlock Pro features setelah 1 journal
- **Root cause**: dua konsep tier digabung
- **Fix**: gate fitur berbayar dengan `subscription_status === 'active'` (konsisten dengan insight di analytics.js:180)

### 2.4 Sharpe ratio salah
- **File**: `backend/src/db.js:885` (`sqrt(252)` di atas per-trade PnL)
- **Symptom**: Sharpe misleading (per-trade Bukan daily returns)
- **Fix**: aggregate PnL per hari sebelum std dev + sqrt(252)
- **Rendah dampak**: biarkan setelah kritis

## Fase 3 - Menengah

### 3.1 `updateUserProgress` `created_at` tidak ada
- Sudah di 1.5, tapi tulis ulang: hapus kolom non-eksisting dari INSERT

### 3.2 `pnlCalendar` UTC vs session `Asia/Jakarta`
- **File**: `backend/src/db.js:962-965`
- **Symptom**: trade di awal hari Indonesia masuk tanggal UTC sebelumnya
- **Root cause**: `t.entry.toISOString().slice(0,10)` vs session bucket `getUTCHours()+7` (db.js:950)
- **Fix**: konsisten `Asia/Jakarta`

### 3.3 `checkBreach` hardcode (1%, 10 position)
- **File**: `backend/src/db.js:154`
- **Symptom**: limit tidak konfigurasi per user
- **Fix**: baca dari `env_config`/user settings
- **Rendah**: opsional

## Fase 4 - Frontend

### 4.1 `ProtectedRoute` cek `data.user` tapi `/auth/me` flat
- **File**: `frontend/src/App.jsx:45-46`
- **Symptom**: `data.user` selalu `undefined` → `setAuthenticated(false)` → user login dialihkan ke `/login` walau valid
- **Root cause**: auth.js `/me` (auth.js:167-181) mengembalikan flat object (`id, tier, ...`), bukan `{ user: {...} }`
- **Fix**: `setAuthenticated(Boolean(data && data.id))`
- **Catatan**: test `api.test.js:46` juga mengasumsikan flat (`meData.id`), jadi frontend salah

### 4.2 `PublicHome` pakai `window.location.href`
- **File**: `frontend/src/App.jsx:68`
- **Symptom**: full page reload, kehilangan SPA state
- **Fix**: `navigate('/dashboard')` dengan `useNavigate`

### 4.3 `uploadFile` tanpa Authorization header
- **File**: `frontend/src/utils/api.js:104-114`
- **Symptom**: upload screenshot 401
- **Fix**: lewati ke `request()` atau attach token sama seperti `request`

### 4.4 `api.js` cek `content-type` case-sensitive
- **File**: `frontend/src/utils/api.js:52`
- **Symptom**: server `Content-Type` uppercase bisa skip check
- **Fix**: `contentType?.toLowerCase().includes('text/html')`

### 4.5 `JournalNew` fetch `/auth/me` setelah render
- **File**: `frontend/src/pages/JournalNew.jsx:13-16`
- **Symptom**: flash "tidak cukup tier" sebelum data user tiba
- **Fix**: bawa `userTier` dari context/state global (App) atau gate server-side

### 4.6 `Subscription` script Midtrans tanpa cleanup
- **File**: `frontend/src/pages/Subscription.jsx:25-29`
- **Symptom**: script diduplikasi saat remount/tab balik
- **Fix**: check `document.querySelector` atau `window.snap`, bersihkan `script.onload`, pakai `AbortController`/cleanup

### 4.7 `LandingPage` feature matrix vs implementasi
- **File**: `frontend/src/pages/LandingPage.jsx:92-93` (`starter:false, pro:false, essentials:false` untuk Charting/Backtesting) + ~317-318 "coming soon"
- **Symptom**: halaman marketing menyatakan charting/backtesting "coming soon" padahal `Charts.jsx`/`Backtester.jsx` ada
- **Fix**: update matrix + copy sesuai implementasi, atau tandai eksplisit "sample data"
- **Catatan**: **jangan lakukan tanpa konfirmasi** karena mengubah matriks fitur (handoff: ask first)

## Fase 5 - Design/UI

### 5.1 Hardcoded pricing di Subscription
- **File**: `frontend/src/pages/Subscription.jsx:80,98` (Rp 100.000) vs `LandingPage.jsx:21,38` (Rp 120.000 / Rp 720.000) vs `TrialGate.jsx:31` (Rp 80.000/120.000)
- **Symptom**: checkout Rp 100rb vs landing Rp 120rb
- **Fix**: satu sumber harga (`PRICING_PLANS` di LandingPage.jsx:4) diimpor ke Subscription/TrialGate
- **Catatan**: backend charge tetap `100000` (`payment.js:32`) dan `subscription.js:7` (Rp 100.000). **Jangan diubah** — ini issue billing terpisah, bukan bug logika. Landing page Rp 120rb = Pro tier. Perlu keputusan: Rp 100rb = Unlimited AI Coach (paket subscription) vs Rp 120rb = Pro tier (paket trading plan). Bisa dua hal berbeda.
- **Verification**: hapus hardcode, test render kedua halaman

### 5.2 CSS duplikat `.modal`/`.btn`
- **File**: `frontend/src/styles.css:2303+`
- **Symptom**: selektor duplikat/sisa prototyping
- **Fix**: rapih, hindari mengubah rendering

## Fase 6 - Opsional / low

### 6.1 Idempotency race di `/import`
- **File**: `backend/src/routes/journals.js:93-123`
- **Symptom**: `findJournalImport` lalu `createJournal` tanpa transaction → duplikat bila dua request bersamaan
- **Fix**: transaction + unique constraint, atau upsert

### 6.2 `checkBreach` hardcoded
- Sudah di 3.3

### 6.3 Tidak ada lint/typecheck
- **File**: root `package.json`, `frontend/package.json`
- **Symptom**: hanya `test` (3 file), no lint/format
- **Fix**: tambahkan `eslint`/`prettier` jika diinginkan (opsional, JANGAN default)

---

## Urutan Eksekusi yang Disarankan

1. Fase 1.1-1.5 (kritis, semua endpoint yang dipakai aktif)
2. Fase 2.1-2.3 (tinggi)
3. Fase 3 (menengah)
4. Fase 4.1-4.6 (frontend, terima kasih untuk 4.7 — butuh konfirmasi)
5. Fase 5-6 (opsional)

Setiap fase: edit → `npm test` (harus tetap 25/25) → `cd frontend && npm run build` (harus OK).

---

## Catatan Verifikasi (terbuksi live)

- `GET /api/risk/stats` → 500 `db is not defined` (server.js:64)
- `GET /api/journals/breaches` → 500 `invalid input syntax for type uuid: "breaches"` (route shadowing)
- `POST /api/journals/rules/progress` → 500 `column "id" ... does not exist` (schema mismatch)
- `POST /api/journals/funding/progress` → 500 `column "id" ... does not exist`
- `/api/auth/me` → flat object, BUKAN `{ user: {...} }` (terbuksi)
- `/api/trading-plans` dengan `tier=5` → 200 (tier gate lolos untuk free? — `tier` di demo user sudah 5 karena `journals.js:203` increment per journal, jadi demo user sudah tier 5; uji coba perlu user tier 0)

## Risk/Residual

- `DEMO_MODE` auth bypass (auth.js:15-22) + `code=demo_code` (auth.js:58-72) = back-door admin. Hanya aktif di dev/test. **Jangan deploy** tanpa dihapus/di-guard.
- `JWT_SECRET` default hardcode (auth.js:7) → harus di-env di production.
- Webhook payment `custom_field1` tanpa validasi order ownership (payment.js:77) — medium, perlu cek.
- `ensureSchema` failure hanya log (db.js:237) → app boot dengan schema rusak.

---

## Keputusan yang Perlu User

1. **Fase 4.7**: update LandingPage matrix (charting/backtesting)? Matriks marketing vs implementasi saat ini tidak konsisten.
2. **Fase 5.1**: Rp 100.000 (checkout/subscription) vs Rp 120.000 (landing Pro) — dua harga berbeda. Mana yang benar untuk paket mana? (Jangan ubah backend tanpa konfirmasi.)
3. **Fase 2.3**: apakah `tier` loyalty atau subscription? Satu konsep atau dua?