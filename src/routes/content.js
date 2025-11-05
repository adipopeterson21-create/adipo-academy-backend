const express = require('express');
const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const { pool } = require('../db');
const { auth, requireAdmin } = require('../middleware/auth');
const router = express.Router();

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 300_000_000 }});

router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM contents ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

router.post('/upload', auth, requireAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file' });
    const { title, description, premium, type } = req.body;
    const stream = cloudinary.uploader.upload_stream({ resource_type: 'auto', folder: 'adipo_academy' }, async (error, result) => {
      if (error) { console.error('Cloudinary upload error', error); return res.status(500).json({ error: 'Upload failed' }); }
      const [r] = await pool.query('INSERT INTO contents (title,description,type,url,public_id,premium,uploaded_by) VALUES (?,?,?,?,?,?,?)', [
        title || result.original_filename || 'file',
        description || '',
        type || (result.resource_type || 'other'),
        result.secure_url,
        result.public_id,
        premium === 'true' || premium === true ? 1 : 0,
        req.user.id
      ]);
      const [created] = await pool.query('SELECT * FROM contents WHERE id = ?', [r.insertId]);
      res.json({ success: true, content: created[0] });
    });
    stream.end(req.file.buffer);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Upload failed' }); }
});

router.post('/toggle-premium/:id', auth, requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const { premium } = req.body;
    await pool.query('UPDATE contents SET premium=? WHERE id=?', [premium ? 1 : 0, id]);
    res.json({ success: true });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

module.exports = router;
