# HunterTrades Journal

**Project summary** – Discord SSO trading journal with tiers, AI reviews, and Midtrans subscription.

**Tech stack** – Node/Express, React+Vite, PostgreSQL, Docker.

---

## Quick Start

```bash
# Install all dependencies
npm run install:all

# Run backend (with demo mode)
cd backend && npm run dev
# Or single command:
DEMO_MODE=true npm start

# Run frontend (if backend already running)
cd frontend && npm run dev
```

The app runs on `http://localhost:3000` (backend) and `http://localhost:5173` (frontend).

---

## Authentication

### Login Flow

1. **Production**: `GET /api/auth/discord` → redirects to Discord OAuth → callback at `/api/auth/callback` issues JWT.
2. **Demo mode**: Set `VITE_DEMO_MODE=true` or `DEMO_MODE=true`, then click "Login with Discord" → returns mock token.

### Token Storage

- JWT saved as `ht_token` in localStorage
- User profile saved as `ht_user` JSON

### Protected Routes

All routes under `/api` (except `/api/health`, `/api/auth/*`) require `Authorization: Bearer <token>` header.

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /api/health | public | Health check |
| GET | /api/auth/discord | public | Initiate Discord OAuth |
| GET | /api/auth/callback | public | OAuth callback (code) |
| POST | /api/auth/logout | user | Revoke session |
| GET | /api/auth/me | user | Current user profile |
| GET | /api/journals | user | List user journals |
| POST | /api/journals | user | Create journal |
| GET | /api/journals/:id | user | Get journal |
| PUT | /api/journals/:id | user | Update journal |
| DELETE | /api/journals/:id | user | Delete journal |
| POST | /api/screenshots | user | Upload screenshot (base64 or file) |
| GET | /api/screenshots/:id | user | Retrieve screenshot |
| GET | /api/tiers/:userId | user | Get tier & points |
| GET | /api/analytics/overview | user | Performance summary |
| GET | /api/analytics/emotions | user | emotion → PnL breakdown |
| POST | /api/subscription/checkout | user | Initiate Midtrans checkout |
| GET | /api/subscription/status | user | Check subscription |
| POST | /api/payment/checkout | user | Create Midtrans Snap token |
| POST | /api/payment/webhook | - | Midtrans notification (SHA512 verified) |
| POST | /api/ai/review/:journalId | user | Request AI Coach review |
| GET | /api/ai/review/:journalId | user | Get cached AI review |
| GET | /api/admin/env | admin | List env config |
| PUT | /api/admin/env | admin | Update env config |
| GET | /api/admin/users | admin | List all users |
| DELETE | /api/admin/users/:id | admin | Deactivate user |
| GET | /api/admin/logs | admin | Recent audit logs |
| POST | /api/admin/deploy | admin | Trigger deployment |
| GET | /api/admin/deploy/status | admin | Deployment status |
| POST | /api/emails/webhook | - | Email notification webhook |

---

## Tier System (Gamification)

### Points Calculation

| Rule | Points |
|------|--------|
| Journal entry logged | +10 |
| Entry screenshot attached | +5 |
| Exit screenshot attached | +5 |
| Notes > 50 chars | +5 |
| 7+ days inactive | –15 |

### Tiers

| Level | Name | Min Points | Perks |
|-------|------|------------|-------|
| 0 | Novice Hunter | 0 | Basic Journaling |
| 1 | Apprentice Hunter | 20 | Weekly AI Coach |
| 2 | Disciplined Hunter | 50 | Detailed Emotion Analytics |
| 3 | Master Hunter | 100 | Community Badge & Mentorship |
| 4 | Apex Hunter | 200 | Unlimited VIP Insights |

---

## AI Coach Quota

- **Free tier**: 1 review per rolling 7 days
- **Subscribed**: Unlimited reviews
- Quota tracked in `ai_review_quota` table

---

## Environment Variables

Create `.env` from `.env.example`:

```bash
# Server
PORT=3000
JWT_SECRET=<your-secret>
DEMO_MODE=true

# Discord OAuth2
DISCORD_CLIENT_ID=your-client-id
DISCORD_CLIENT_SECRET=your-client-secret
DISCORD_REDIRECT_URI=http://localhost:5173/api/auth/callback
ADMIN_DISCORD_IDS=998877665544332211

# Midtrans Payment
MIDTRANS_SERVER_KEY=SB-Mid-server-XXXXX
MIDTRANS_IS_PRODUCTION=false

# Email (optional - for notifications)
RESEND_API_KEY=re_xxxxx
RESEND_DOMAIN=huntertrades.com
FROM_EMAIL=noreply@huntertrades.com

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=huntertrades
DB_USER=huntertrades
DB_PASSWORD=huntertrades_password

# Storage
UPLOAD_PATH=./uploads
```

---

## Development

### Project Structure

```
backend/
  src/
    db.js           # PostgreSQL layer + schema bootstrap
    server.js       # Express app + routes
    routes/         # API route handlers
frontend/
  src/
    pages/         # React page components
    utils/         # API client, helpers
    styles.css     # Design system
test/
  api.test.js     # Node.js test suite
```

### Running Tests

```bash
cd backend && npm test
```

### Linting

No linter configured by default. Add ESLint/Prettier as needed.

---

## Deployment

Deploy via GitHub Actions or manually:

1. Build frontend: `npm run build` in `/frontend`
2. Copy `frontend/dist` to static file server
3. Run backend: `NODE_ENV=production npm start`
4. Ensure PostgreSQL is reachable

Environment: Set all vars except demo-mode flags.

---

## Security Notes

- Webhook signatures verified with SHA512 (Midtrans)
- Rate limiting: 200 req / 15 min / IP
- JWT expires: 7 days
- Screenshots stored on disk (consider S3 for prod)