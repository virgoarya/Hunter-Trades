# Dokumen PRD

## 1. Latar Belakang dan Tujuan
Aplikasi desktop untuk trader komunitas Hunter Trades mencatat jurnal trading, mengunggah screenshot entry/exit, melacak emosi, dan menerima coaching AI. Tujuan: meningkatkan disiplin, mengurangi bias, dan memberi insight berbasis data.

## 2. Pengguna dan Peran
- **Trader**: mengisi jurnal, melihat tier badge, menerima AI review.
- **Developer**: mengembangkan fitur, memelihara infrastruktur.
- **Community Admin**: mengelola Discord SSO, mengatur tier, mengawasi pembayaran.

## 3. Requirements
- Windows 10+ desktop (Electron).
- Login via Discord OAuth2 (SSO).
- CRUD jurnal dengan screenshot sebelum & sesudah.
- Sistem poin & badge tier.
- AI Review SaaS: 1 gratis per minggu, unlimited untuk subscriber.
- Pembayaran bulanan Rp100.000 via Xendit.
- Admin dashboard untuk ubah env (Discord server ID, feature flag).

## 4. Core Features
1. **Journal Entry** – buat, edit, hapus, lampirkan screenshot, tag emosi.
2. **Discord SSO** – autentikasi satu klik dengan server komunitas.
3. **Tier Badging** – poin, badge, penalti untuk konsistensi.
4. **AI Coach Review** – analisis mingguan, skor, saran.
5. **Subscription Management** – checkout, status, renewal.
6. **Admin Env Config** – ubah variabel lingkungan.

## 5. User Flow
1. Buka aplikasi.
2. Login via Discord SSO.
3. Jika belum berlangganan, tampilkan opsi subscription.
4. Dashboard menampilkan tier, poin, jurnal terbaru.
5. Pilih "Buat Journal" → isi data, upload screenshot.
6. Simpan → sistem hitung poin, update tier.
7. AI Review diproses (gratis 1x/minggu atau unlimited bila berbayar).
8. Lihat feedback di halaman detail jurnal.
9. Admin dapat ubah env lewat Admin Dashboard.

## 6. Arsitektur
Ide → Database → Backend API → Frontend UI → AI Review SaaS. Discord OAuth menghubungkan pengguna ke JWT.

## 7. Skema Database
- **users**: id, discord_id, email, tier, subscription_status.
- **journals**: id, user_id, symbol, position, entry_time, exit_time, pnl, emotion, notes.
- **screenshots**: id, journal_id, type, url.
- **ai_reviews**: id, journal_id, review_text, score, created_at.
- **env_config**: key, value.

## 8. Tech Stack
- Auth: Discord OAuth2.
- Backend: Node.js + Express.
- DB: PostgreSQL.
- Frontend: Electron + React.
- Deployment: Docker on Azure App Service.

## 9. Task Breakdown
- Implement Discord SSO.
- CRUD jurnal dengan upload Azure Blob.
- Tier calculation job.
- Integrasi AI Review SaaS.
- Subscription checkout via Xendit.
- Admin env UI.
