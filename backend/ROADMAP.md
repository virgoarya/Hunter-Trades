# HunterTrades PropFirm SaaS - Product Roadmap

## Vision
Trading journal SaaS khusus trader PropFirm dengan fitur risk management comprehensive, breach detection otomatis, dan tier gamifikasi untuk melacak performa dan memaksimalkan kesempatan funding.

---

## Phase 1: Data Model & Core Risk Management ✅
**Completed**: PropFirm fields (stop_loss, take_profit, risk_pct, position_size, projected_pnl, breach_detected)
- PostgreSQL schema dengan migration otomatis
- Hydrator methods untuk semua field
- Risk calculation logic (projected PnL = position_size * (TP - entry))

---

## Phase 2: Frontend & User Experience ✅
**Completed**: 
- JournalNew form dengan section risk management
- RiskDashboard halaman `/risk` dengan statistik drawdown
- Tombol shortcut dari Dashboard
- Live projected PnL preview di form

---

## Phase 3: Breach Prevention & Validation ✅
**Completed**:
- POST /api/journals auto-check breach sebelum save
- GET /api/journals/breaches - list breach journals
- POST /api/journals/validate - pre-trade validation endpoint
- GET /api/risk/stats - statistik risk per user
- Logic: Max Daily Loss (2%) & Max Total Drawdown (5%)

---

## Phase 4: Consistency Rule Tracker (Sedang Dikerjakan)
**Target**: Menambahkan fitur Consistency Rule - kebijakan prop firm yang paling kritis

### Fitur:
- **Max % Per Trade** — batas maksimal risiko per trade (default 2-5% dari account)
- **Max % Per Day** — batas total loss dalam 1 trading day
- **Max % Per Week** — batas loss aggregat dalam 7 hari
- **Rules Enforcement** — otomatis menandai breach saat trade closings
- **Visual Indicator** — progress bar menampilkan berapa % dari quota yang tersisa

### API Endpoints:
- `GET /api/rules/:userId` — retrieve user's active prop firm rules
- `POST /api/rules/validate` — validate trade against all active rules
- `GET /api/rules/progress/:userId` — current progress toward breach limits

### Database:
- `prop_firm_rules` table: rule_type, limit_value, period (daily/weekly/monthly), is_active
- `user_rule_progress` table: user_id, period_start, current_loss, current_drawdown

---

## Phase 5: Funding Stage Tracker
**Target**: Melacak progres trader dari phase ke phase funding

### Fitur:
- **Phase 1: Evaluation** — target profit (e.g., 10%) dengan risk constraint
- **Phase 2: Verification** — maintenance profit target (e.g., 5% bulanan)
- **Phase 3: Funded Account** — trader mendapatkan modal real
- **Milestone Tracking** — visual progres dari phase ke phase
- **Auto-upgrade** — saat mencapai target, upgrade tier otomatis

### API:
- `GET /api/funding/status/:userId` — current phase and progress
- `POST /api/funding/advance` — attempt phase advancement

---

## Phase 6: AI Coach Integration
**Target**: AI-powered risk management review

### Fitur:
- **Trade Analysis** — AI review trade entries untuk risk compliance
- **Pattern Detection** — detect high-risk behavior patterns
- **Recommendations** — suggest position size adjustments
- **Quota System** — free tier (1 review/minggu) vs subscribed (unlimited)

### API:
- `POST /api/ai/review/:journalId` — request AI Coach review
- `GET /api/ai/review/:journalId` — get cached review

---

## Phase 7: Admin Configuration & Onboarding
**Target**: Admin bisa konfigurasi prop firm rules per trader

### Fitur:
- **Rule Configuration** — set MAX_DAILY_LOSS, MAX_DRAWDOWN per account tier
- **Trader Onboarding** — konfigurasi initial risk parameters saat sign-up
- **Breach Management** — admin bisa override/manual adjust breach flags
- **Subscription Integration** — non-active users gagal create journal

### API:
- `GET /api/admin/rules` — list all rule configurations
- `PUT /api/admin/rules` — update prop firm rules

---

## Phase 8: Export & Analytics
**Target**: Export data untuk analysis dan reporting

### Fitur:
- **CSV Export** — export all journals dengan risk metrics
- **Performance Reports** — weekly/monthly PnL dengan drawdown analysis
- **Tier Progress** — visual progress ke next tier berdasarkan journaling points
- **API Export** — endpoint untuk integrasi dengan tools luar

### API:
- `GET /api/export/journals?format=csv` — export journals
- `GET /api/analytics/detailed?userId=:id` — detailed analytics

---

## Phase 9: Community & Social Features ✅
**Target**: Gamifikasi & community engagement

### Fitur:
- **Leaderboard** — top traders berdasarkan profit consistency ✅
- **Badges & Achievements** — achievements untuk milestone ✅
- **Shared Setups** — opt-in sharing setups ✅
- **Discord Integration** — planned for future

### API:
- `GET /api/leaderboard` — top traders ranking ✅
- `POST /api/badges/earn` — earn achievement badges ✅
- `GET /api/badges` — get user badges ✅
- `POST /api/shared-setups` — share setup ✅
- `GET /api/shared-setups` — get shared setups ✅
- `GET /api/shared-setups/user` — user's shared setups ✅

---

## Phase 10: Mobile & Notifications ✅
**Target**: Mobile-responsive design & notification system

### Fitur ✅:
- **Mobile-Responsive** — full fitur di mobile browser ✅
- **Windows 11 Taskbar Navigation** — bottom navigation bar di mobile ✅
- **Community Page** — leaderboard, badges, shared setups ✅

### API:
- `GET /api/leaderboard` — top traders ranking
- `POST /api/badges/earn` — earn achievement badges
- `GET /api/badges` — get user badges
- `POST /api/shared-setups` — share setup
- `GET /api/shared-setups` — get shared setups
- `GET /api/shared-setups/user` — user's shared setups

### Next Steps:
- **Push Notifications** — breach warnings, tier upgrades (web push / service worker)
- **Email Summaries** — mingguan progress dan analysis (nodemailer)
- **Telegram Webhook** — real-time breach alerts (bot API)

---

## Success Metrics
- **Breach Detection Accuracy** — < 5% false negatives
- **User Retention** — 30-day active user rate > 60%
- **Tier Upgrade Conversion** — 25% free → subscribed
- **Rule Compliance** — 90% trades pass pre-trade validation

---

## Timeline (Estimated)
| Phase | Duration | Key Deliverable |
|-------|----------|-----------------|
| 1 | ✅ Selesai | Data model & core risk |
| 2 | ✅ Selesai | Frontend UI/UX |
| 3 | ✅ Selesai | Breach prevention |
| 4 | ⏳ Dikerjakan | Consistency Rule Tracker |
| 5 | Menunggu | Funding Stage Tracker |
| 6 | Menunggu | AI Coach Integration |
| 7 | Menunggu | Admin Configuration |
| 8 | ✅ Selesai | Export & Analytics |
| 9 | ✅ Selesai | Community Features |
| 10 | ✅ Selesai (Mobile) | Mobile-responsive & Taskbar Navigation |

---

## Dependencies Between Phases
- Phase 4 → Phase 5 (consistency rules foundation for funding tracking)
- Phase 3 → Phase 6 (breach logic foundation for AI review)
- Phase 1 → Seluruh phases (data model sudah ada untuk semua fitur)
- Phase 7 → Phase 8 (admin config needed for export customization)
- Phase 8 → Phase 9 (analytics data foundation for community features)
