// server.js - HunterTrades Journal Express Server Assembly
const express = require('express');
const cors = require('cors');
const path = require('path');
const rateLimit = require('express-rate-limit');

// Rate limiting middleware
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per windowMs
  message: { error: 'Too many requests' },
  standardHeaders: true,
  legacyHeaders: false,
});

const { db } = require('./db');

const { router: authRouter } = require('./routes/auth');
const journalsRouter = require('./routes/journals');
const screenshotsRouter = require('./routes/screenshots');
const tiersRouter = require('./routes/tiers');
const subscriptionRouter = require('./routes/subscription');
const aiReviewRouter = require('./routes/aiReview');
const adminRouter = require('./routes/admin');
const paymentRouter = require('./routes/payment');
const analyticsRouter = require('./routes/analytics');
const shareRouter = require('./routes/share');
const leaderboardRouter = require('./routes/leaderboard');
const { router: emailsRouter } = require('./routes/emails');
const pushRouter = require('./routes/push');
const tradingPlanRouter = require('./routes/tradingPlan');
const alertsRouter = require('./routes/alerts');
const integrationsRouter = require('./routes/integrations');

const app = express();
const PORT = process.env.PORT || 3000;

// Standard middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/api/', apiLimiter); // Rate limiting for API routes

// Serve frontend build if present
const frontendDist = path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendDist));
const frontendPublic = path.join(__dirname, '../../frontend');
app.use('/static', express.static(frontendPublic));

// Healthcheck & metadata endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'HunterTrades Journal API',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Prop Firm Risk Management endpoint
app.get('/api/risk/stats', async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ error: 'userId parameter is required' });
    }
    const riskStats = await db.queryRiskStats(userId);
    res.json(riskStats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch risk statistics', details: error.message });
  }
});

app.use('/api/share', shareRouter);
app.use('/api/auth', authRouter);
app.use('/api/journals', journalsRouter);
app.use('/api/screenshots', screenshotsRouter);
app.use('/api/tiers', tiersRouter);
app.use('/api/subscription', subscriptionRouter);
app.use('/api/ai', aiReviewRouter);
app.use('/api/admin', adminRouter);
app.use('/api/payment', paymentRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/leaderboard', leaderboardRouter);
app.use('/api', leaderboardRouter);
app.use('/api/emails', emailsRouter);
app.use('/api/push', pushRouter);
app.use('/api/trading-plans', tradingPlanRouter);
app.use('/api/alerts', alertsRouter);
app.use('/api/integrations', integrationsRouter);

// Fallback for SPA routing in production / desktop mode
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'Endpoint not found' });
  }
  const indexPath = path.join(__dirname, '../../frontend/index.html');
  res.sendFile(indexPath, (err) => {
    if (err) next();
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message
  });
});

// Start listener only when run directly (enables supertest/testing without port conflicts)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`HunterTrades Journal API running on http://localhost:${PORT}`);
  });
}

// Initialize background scheduler
require('./scheduler');

module.exports = app;
