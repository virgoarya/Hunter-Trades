# Hunter Trades - Development Guidelines

## Available Workflows
- /workflows feature-dev  - Pengembangan fitur baru (Design -> Implement -> Review -> Verify)
- /workflows security-audit - Audit keamanan khusus Auth dan Payment

## Key Skills to Use
- `nodejs-backend-patterns` - Best practices untuk backend Express/Node.js
- `dataviz` - Visualisasi data trading (Recharts/Lightweight Charts)
- `backtesting-frameworks` - Pengembangan sistem backtest
- `security-review` - Review keamanan aplikasi trading
- `payment-integration` - Integrasi Midtrans

## Project Structure
```
backend/
  src/
    db.js           # PostgreSQL layer + schema bootstrap
    server.js       # Express app + routes
    routes/         # API route handlers (20+ routes)
    services/       # Backend services (analyticsEngine)
frontend/
  src/
    pages/         # React page components
    components/    # UI komponen
    dashboard/     # Analytics dashboard
    utils/         # API client, helpers
```

## Development Commands
```bash
# Install all dependencies
npm run install:all

# Run backend (with demo mode)
npm run dev:backend

# Run frontend
npm run dev:frontend

# Run tests
npm test

# Build frontend
npm run build
```
