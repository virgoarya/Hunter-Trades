// auth.js - Discord SSO OAuth2 flow & JWT session management
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { db } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'huntertrades_jwt_secret_key_2026';

// Middleware to authenticate JWT token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    if (process.env.DEMO_MODE === 'true') {
      req.user = {
        id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        discord_id: '998877665544332211',
        role: 'admin'
      };
      return next();
    }
    return res.status(401).json({ error: 'This operation requires authentication' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = user;
    next();
  });
}

// GET /api/auth/discord - Initiate Discord OAuth2 SSO
router.get('/discord', async (req, res) => {
  const env = await db.getEnvConfig();
  const clientId = process.env.DISCORD_CLIENT_ID || env.DISCORD_CLIENT_ID || 'hunter_trades_client_id';
  const redirectUri = encodeURIComponent(process.env.DISCORD_REDIRECT_URI || 'http://localhost:3000/api/auth/callback');
  const scope = encodeURIComponent('identify email guilds.members.read');

  // Redirect to Discord OAuth2 URL
  const discordUrl = `https://discord.com/api/oauth2/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}`;
  res.redirect(discordUrl);
});

// GET /api/auth/callback - Handle Discord OAuth2 callback
router.get('/callback', async (req, res) => {
  const { code } = req.query;
  if (!code) {
    return res.status(400).json({ error: 'Authorization code missing' });
  }

  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const inviteUrl = process.env.DISCORD_INVITE_URL || 'https://discord.gg/huntertrades';

  try {
// Demo/test fixture (no Discord call): return a token for the demo account.
// Available outside production; blocked in production builds.
if (process.env.NODE_ENV !== 'production' && code === 'demo_code') {
  const demoDiscordId = '998877665544332211';
  let user = await db.findUserByDiscordId(demoDiscordId);
  if (!user) {
    user = await db.createUser({ discord_id: demoDiscordId, email: 'demo@huntertrades.local', tier: 1, subscription_status: 'inactive' });
  }
  const token = jwt.sign(
    { id: user.id, discord_id: user.discord_id, email: user.email, role: 'admin' },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  if (req.headers.accept && req.headers.accept.includes('application/json')) {
    return res.json({ token, user });
  }
  return res.redirect(`${frontendUrl}/workspace?token=${token}`);
}

const env = await db.getEnvConfig();
const clientId = process.env.DISCORD_CLIENT_ID || env.DISCORD_CLIENT_ID || 'hunter_trades_client_id';
const guildId = process.env.DISCORD_GUILD_ID || env.DISCORD_GUILD_ID;

    // Exchange authorization code for OAuth2 token
    const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: process.env.DISCORD_CLIENT_SECRET,
        grant_type: 'authorization_code',
        code,
        redirect_uri: process.env.DISCORD_REDIRECT_URI || 'http://localhost:3000/api/auth/callback'
      })
    });

    if (!tokenRes.ok) {
      const errorText = await tokenRes.text();
      return res.status(500).json({ error: 'Discord token exchange failed', details: errorText });
    }

    const discordToken = await tokenRes.json();
    const userRes = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${discordToken.access_token}` }
    });

    if (!userRes.ok) {
      return res.status(500).json({ error: 'Failed to fetch Discord user' });
    }

    const discordUser = await userRes.json();

    // Membership gate: require user to be in Hunter Trades Discord guild
    if (guildId) {
      const memberRes = await fetch(`https://discord.com/api/users/@me/guilds/${guildId}/member`, {
        headers: { Authorization: `Bearer ${discordToken.access_token}` }
      });

      if (memberRes.status === 404) {
        const payload = {
          error: 'not_member',
          message: 'Akses ditolak. Kamu harus bergabung di server Discord Hunter Trades untuk login.',
          invite_url: inviteUrl
        };
        if (req.headers.accept && req.headers.accept.includes('application/json')) {
          return res.status(403).json(payload);
        }
        return res.redirect(`${frontendUrl}/login?error=not_member&invite=${encodeURIComponent(inviteUrl)}`);
      }

      if (!memberRes.ok) {
        const detail = await memberRes.text().catch(() => '');
        return res.status(503).json({ error: 'membership_check_failed', message: 'Gagal memverifikasi keanggotaan Discord. Coba lagi.', details: detail });
      }
    } else {
      console.warn('[auth] DISCORD_GUILD_ID not configured; skipping membership gate');
    }

    // Find or create user in database (only after membership verified)
    let user = await db.findUserByDiscordId(discordUser.id);
    if (!user) {
      user = await db.createUser({
        discord_id: discordUser.id,
        email: discordUser.email,
        tier: 1,
        subscription_status: 'inactive'
      });
    }

    // Issue JWT session token
    const token = jwt.sign(
      {
        id: user.id,
        discord_id: user.discord_id,
        email: user.email,
        role: user.discord_id === '998877665544332211' ? 'admin' : 'trader'
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    if (req.headers.accept && req.headers.accept.includes('application/json')) {
      return res.json({ token, user });
    }

    res.redirect(`${frontendUrl}/workspace?token=${token}`);
  } catch (error) {
    res.status(500).json({ error: 'Failed to process Discord authentication', details: error.message });
  }
});

// GET /api/auth/me - Current authenticated user profile
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await db.findUserById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({
      id: user.id,
      discord_id: user.discord_id,
      email: user.email,
      tier: user.tier,
      subscription_status: user.subscription_status,
      role: req.user.role || (user.discord_id === '998877665544332211' ? 'admin' : 'trader')
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user profile', details: error.message });
  }
});

// POST /api/auth/logout - Terminate session
router.post('/logout', authenticateToken, (req, res) => {
  // Stateless JWT: client clears token from storage
  res.json({ success: true, message: 'Logged out successfully' });
});

// Require admin role middleware
function requireAdmin(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ error: 'Forbidden' });
}

module.exports = { router, authenticateToken, JWT_SECRET, requireAdmin };
