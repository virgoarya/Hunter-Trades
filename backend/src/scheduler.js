// scheduler.js - Background tasks (Weekly Email, Cleanup, etc.)
const { db } = require('./db');
const emailService = require('./routes/emails');

const sendWeeklySummary = emailService.sendWeeklySummary;

async function runWeeklySummaries() {
  console.log('Running weekly summaries...');
  const users = await db.getUsers();

  for (const user of users) {
    if (user.subscription_status === 'active') {
      await sendWeeklySummary(user.id);
    }
  }
}

// In production, use cron package:
// const cron = require('node-cron');
// cron.schedule('0 0 * * 1', runWeeklySummaries); // Every Monday at 00:00

// Dev/Mock trigger
if (process.env.NODE_ENV === 'development') {
  console.log('Scheduler initialized (dev mode).');
}

module.exports = { runWeeklySummaries };