# Plan: Replikasi Fitur TraderWaves → Hunter Trades

## 1. Context

**Sumber**: https://traderwaves.com/ (halaman /, /pricing, /journal, /analytics, /charts, /alerts, /wave-ai, /backtester, /crypto, /calculators, /mobile).
**Proyek**: Hunter Trades — Electron/React (Vite) + Express/Postgres + Discord SSO + Midtrans/Xendit, frontend `frontend/`, backend `backend/`, test `test/api.test.js`.

**Kesimpulan riset**: TraderWaves hanya punya 2 tier aktif (Free/Pro) + Elite "coming soon". Produk: jurnal gratis selamanya, dashboard unlimited, analitik core gratis; Pro menambah kedalaman analitik (M1 equity, MAE/MFE, WaveScore), alerts, AI Coach/Wave AI/AI insights, backtesting, crypto portfolio, 36 calculator. Tiap halaman punya FAQ yang eksplisit soal batas fitur dan batas AI (tidak ada prediksi/saran).

**Koreksi harga yang ditemukan** (penting sebelum implementasi):
- Bayaran aktual = `Rp 100.000`/bulan: `backend/src/routes/payment.js:32` (`gross_amount: 100000`) dan `backend/src/routes/subscription.js:14` (`MONTHLY_PRICE_IDR = 100000`, `monthly_cost: 'Rp 100.000'`).
- Landing page menulis `Rp 120.000` (`LandingPage.jsx:4-52`). Inkonsisten. Tetapkan **Rp 100.000/30 hari** sebagai sumber kebenaran; ESSENTIALS `Rp 720.000/12 bulan` (setara 40% off).
- Subscription `Status` tidak menyatakan model "free forever"; `TrialGate` memblokir akses setelah 14 hari. Ini harus diubah agar cocok narasi.

**Batas data (satu baris)**: TraderWaves memakai feed broker/market data (MT4/5, cTrader, TradeLocker, 1,021 market, harga real-time, kripto 400+ aset). Hunter Trades tidak punya feed tersebut, jadi fitur yang butuh harga real-time (price alert level, candle/MAE-MFE akurat, backtester 1,000+ market, portfolio kripto live) **tidak** diklaim; yang disalin hanya versi yang bisa dihitung dari data jurnal yang ada (P&L, emosi, hold time, hari/jam, drawdown, dll).

## 2. Approach (urutan perilaku, berbasis fitur bukan file)

### Fase 0 — Pricing & positioning (visual + akses gratis selamanya)
1. `LandingPage.jsx` `PRICING_PLANS` (baris 4-52): ubah menjadi `FREE` (Rp 0, "Gratis Selamanya", tag "Tanpa kartu kredit") dengan 4 fitur inti (journal + screenshot, poin/badge/leaderboard, analitik dasar P&L/win rate/drawdown, AI Coach 1×/minggu); `PRO` (Rp 100.000/30 hari, "Popular") = FREE + unlimited AI 24/7, analitik lanjutan (expectancy, emosi, arah, heatmap session), CSV export, alert drawdown; `ESSENTIALS` (Rp 720.000/12 bulan, "Hemat 40%") = identik PRO dengan penekanan tahunan. Hapus duplikat "Create Trading Plan Checklist" dari PRO/ESSENTIALS (fitur itu ada di semua tier atau bersifat gratis; jangan klaim sebagai nilai tambah Pro).
2. Hapus `style={{ display: 'none' }}` di `LandingPage.jsx:261` pada `<section className="pricing-section">`; CSS sudah ada di `styles.css:2508-2526` (`.pricing-section`, `.price-card`, `.price-features`, `.feature-item`, `.check-icon`). Pastikan sticky CTA masih menuju `/login` atau `/subscription` sesuai kebutuhan.
3. Hero: ganti `hero-note` "14 hari gratis · Tanpa kartu kredit · Batal kapan saja" menjadi "Gratis selamanya · Tanpa kartu kredit · Batal kapan saja" (konsisten dengan FREE tier).
4. `TrialGate.jsx`: setelah trial habis, jangan menutup akses; ganti gate hard-block menjadi banner upgrade "Lanjutkan gratis dengan fitur inti" + tombol "Lihat Pro". Tanpa ini, narasi "free forever" palsu dan user kehilangan akses.
5. `Subscription.jsx` + `subscription.js`: pastikan label `Rp 100.000` dan pernyataan "Gratis tier selamanya; Pro Rp 100.000/bulan atau Rp 720.000/12 bulan"; `payment.js:32` tetap `100000` (tidak diubah). Opsional: tambah opsi tahunan `720000` di checkout.
6. Verifikasi visual: `/pricing` sticky, 3 kartu, PRO menampilkan 8 fitur (4 gratis + 4 Pro), ESSENTIALS 8 fitur sama.

### Fase 1 — Journal & insight per trade
7. **WaveScore** (0-100, 5 pillar Entry/Risk/Exit/Stability/Tempo): hitung server-side dari field yang ada (`risk_pct`, `position_size`, `entry_time`/`exit_time`, `pnl`, `emotion`, `stop_loss`/`take_profit`) — bukan dari feed harga. Tambahkan `Db.getWaveScore(journal)` atau endpoint `GET /api/analytics/wave-score/:journalId`. Tampilkan radar/ringkas di `JournalDetail.jsx`. Input: 1 journal dengan `risk_pct=1%`, `position=1 lot`, hold 3h 48m, PnL +.084 → output 0-100 sah dan pillar dapat dijelaskan.
8. **CSV export journal**: route `GET /api/journals/export?range=30` dengan header date,symbol,position,entry_time,pnl,emotion,notes; test: 3 journal terfilter sesuai range → baris CSV = 3 + header.
9. **Trade sharing**: `shared_setups` sudah ada; tambahkan view publik read-only (`/share/:token`) dengan pencetakan token HMAC; test: token valid → 200 + isi, token salah → 404, tanpa auth ke `/api/journals` tetap 401.

### Fase 2 — Analitik kedalaman (free vs Pro)
10. Tambah satu query `Db.getAnalyticsMetrics(userId, range)` di `db.js:543` (setelah `getDetailedAnalytics`) yang mengembalikan: profit factor, expectancy, Sharpe, std dev, avg win/loss, avg duration (menit), max balance drawdown %, best/worst weekday, best/worst hour, hold-time sweet spot, recovery-after-loss, symbol metrics, session performance, PnL calendar (harian/mingguan/tahunan). Tidak perlu tabel baru (SELECT dari `journals`).
11. `routes/analytics.js`: endpoint `GET /api/analytics/metrics` yang membungkusnya; `Analytics.jsx`: tambah widget grid (maks 8) + toggle Pro untuk `wave-score`/reveal batas.
12. **Insight reveal 3/minggu, 24 jam**: simpan di tabel `insight_reveals(user_id, week_start, slot, seen_at)` (tambah kolom/tabel, migrasi additive); endpoint reveal batas 3 untuk non-subscriber, unlimited untuk active. Uji: user non-subscribe reveal ke-4 → 429 `INSIGHT_LIMIT`; setelah 24 jam slot bebas → 200.

### Fase 3 — Alerts
13. Tabel `alert_rules(id, user_id, type, condition_json, channels, created_at)`; evaluation tiga titik: (a) saat create/update journal (trade close, profit target, daily drawdown), (b) cron jam/5 menit (session open, price level dari harga manual), (c) polling ringan. Delivery: in-app + `routes/push.js` (sudah ada), email 100/bulan via Resend (opsional, baki counter), Telegram opional.
14. Uji: journal dengan `pnl` merugikan sebesar daily drawdown 5% saat `daily_loss_limit=4%` → rule fire sekali; alert history menampilkan; `dedupe` mencegah double-fire.

### Fase 4 — Alat bantu (kalkulator & backtester ringan)
15. **Kalkulator 12 inti** di `frontend/src/pages/` baru `Calculators/` (pure JS, tanpa dependency baru): position size, R:R, pip value, risk of ruin, drawdown recovery, Kelly, break-even win rate, expectancy, liquidation, ATR size, portfolio risk, Fibonacci/pivot. Satu halaman dengan form + hasil; uji unit untuk 3 formula kunci (mis. position size = risk/stop distance).
16. **Backtester mini**: upload CSV OHLC, replay 1 baris per langkah dengan spread/slippage/commission, simpan session di localStorage; tanpa 1,000 market, tanpa custom indicator. Uji: CSV 5 baris, 1 entry/1 exit, hitung net P&L sesuai kost.
17. **PWA**: `manifest.json` + service worker minimal agar installable di browser (replikasi desktop/mobile tanpa app store).

## 3. Critical Files & Anchors

| File | Anchor | Peran |
|---|---|---|
| `frontend/src/pages/LandingPage.jsx` | 4-52, 261 | `PRICING_PLANS` + hidden pricing section |
| `backend/src/db.js` | 519-645 | analytics queries yang diperpanjang (`getDetailedAnalytics`, `getSessionHeatmap`, `queryUserEmotionStats`) |
| `backend/src/routes/analytics.js` | seluruh | endpoint `/metrics`, `/export`, gate insight |
| `backend/src/routes/payment.js` | 22-40, 79-100 | checkout Rp 100.000 + webhook (jangan ubah angka) |
| `frontend/src/components/TrialGate.jsx` | 26-72 | ubah hard gate → upgrade banner |

## 4. Verification (input → expected)

- **Build**: `cd frontend && npm run build` pass; `npm test` (root) pass.
- **Pricing**: buka `/` → section terlihat, CTA "Rp 100.000" pada PRO, ESSENTIALS "Rp 720.000/12 bulan", FREE "Rp 0". Modal subscription menampilkan angka sama.
- **Akses gratis**: user non-subscriber + trial habis → masih bisa masuk dashboard/journal; banner upgrade muncul; AI review ke-2 minggu ini → 429 `AI_WEEKLY_LIMIT`.
- **WaveScore**: buat 1 journal `pnl=120`, `risk_pct=1`, `entry/exit` valid → `GET /api/analytics/wave-score/:id` → `{total: 0-100, pillars: 5 key, summary: string}`.
- **CSV journal**: seed 3 journal, range 30 → 3 data rows + header; range 0 → 0 data rows.
- **Insight limit**: non-subscriber 4 reveal minggu yang sama → ke-4 429; status week_start berubah → 200.
- **Alert**: 1 journal loss besar saat threshold 4% → 1 alert di `alert_history`, fire sekali; jurnal berikutnya tidak duplikat.
- **Calculator**: position size dengan risiko 100 & stop 10 → 10 unit (sesuai formula), tanpa error.

## 5. Assumptions & Contingencies

- Elite tetap "coming soon"; tidak ada harga internal.
- Integrasi broker asli, harga real-time, dan backtester 1,000+ market **tidak** dimulai karena tidak ada feed; landing tidak boleh menampilkan klaim yang tidak terpasang.
- `subscription.js` tetap sumber angka Rp 100.000; `payment.js:32` tidak diubah.
- Schema: hanya add tabel/kolom baru (mis. `alert_rules`, `insight_reveals`); tidak mengubah tabel lama; `ensureSchema` idempotent.
- Jika push subscription hilang saat restart (in-memory `push.js`), migrasi ke tabel DB pada fase 3; verifikasi tidak ada alert hilang yang penting.
- AI chat natural language: tidak ada provider LLM; gunakan rule-based insight dari data (bukan klaim "Wave AI chat") kecuali provider dikonfigurasi.
