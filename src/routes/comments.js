const express = require('express');
const { pool } = require('../db');
const { auth } = require('../middleware/auth');
const router = express.Router();

router.post('/:contentId', auth, async (req, res) => {
  try {
    const contentId = req.params.contentId;
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Empty comment' });
    const [r] = await pool.query('INSERT INTO comments (user_id,content_id,message) VALUES (?,?,?)', [req.user.id, contentId, message]);
    const [rows] = await pool.query('SELECT * FROM comments WHERE id = ?', [r.insertId]);
    res.json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

router.get('/:contentId', async (req, res) => {
  try {
    const contentId = req.params.contentId;
    const [rows] = await pool.query('SELECT c.*, u.name as userName FROM comments c LEFT JOIN users u ON c.user_id = u.id WHERE content_id = ? ORDER BY created_at DESC', [contentId]);
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

module.exports = router;
