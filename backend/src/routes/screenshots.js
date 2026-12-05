// screenshots.js - Upload and retrieval of trade entry/exit chart screenshots
const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { db } = require('../db');
const { authenticateToken } = require('./auth');

const UPLOAD_DIR = process.env.UPLOAD_PATH || path.join(__dirname, '../../uploads');

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

router.use(authenticateToken);

// Helper: save base64 image to disk and return public URL
function saveImageToDisk(base64, type, journalId, userId) {
  return new Promise((resolve, reject) => {
    try {
      if (!base64.startsWith('data:image/')) {
        return reject(new Error('Invalid image format'));
      }

      const timestamp = Date.now();
      const ext = base64.split(';')[0].split('/')[1] || 'png';
      const filename = `${type}-${journalId}-${timestamp}.${ext}`;
      const filepath = path.join(UPLOAD_DIR, filename);

      const base64Data = base64.split(',')[1];
      const buffer = Buffer.from(base64Data, 'base64');

      fs.writeFile(filepath, buffer, (err) => {
        if (err) return reject(err);
        const url = `/static/uploads/${filename}`;
        resolve(url);
      });
    } catch (e) {
      reject(e);
    }
  });
}

// POST /api/screenshots - Upload entry/exit screenshot
router.post('/', async (req, res) => {
  const { journal_id, type, url, base64_image } = req.body;

  if (!journal_id || !type) {
    return res.status(400).json({ error: 'journal_id and type (entry/exit) are required' });
  }

  if (!['entry', 'exit'].includes(type.toLowerCase())) {
    return res.status(400).json({ error: "type must be 'entry' or 'exit'" });
  }

  try {
    let finalUrl = url;

    // If base64 provided, save to disk
    if (base64_image) {
      finalUrl = await saveImageToDisk(base64_image, type, journal_id, req.user.id);
      // Store in public folder
      finalUrl = `http://localhost:${process.env.PORT || 3000}${finalUrl}`;
    }

    const screenshot = await db.addScreenshot({
      journal_id,
      type: type.toLowerCase(),
      url: finalUrl
    });

    res.status(201).json(screenshot);
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload screenshot', details: error.message });
  }
});

// GET /api/screenshots/:id - Retrieve screenshot details
router.get('/:id', async (req, res) => {
  try {
    const screenshot = await db.getScreenshotById(req.params.id);
    if (!screenshot) {
      return res.status(404).json({ error: 'Screenshot not found' });
    }
    res.json(screenshot);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch screenshot', details: error.message });
  }
});

module.exports = router;