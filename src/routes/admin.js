const express = require('express');
const { pool } = require('../db');
const { auth, requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/users', auth, requireAdmin, async (req, res) => {
  const [rows] = await pool.query('SELECT id,name,email,role,status,isPremium,created_at FROM users ORDER BY created_at DESC');
  res.json(rows);
});

router.post('/block', auth, requireAdmin, async (req, res) => {
  try {
    const { userId, reason } = req.body;
    await pool.query('UPDATE users SET status=? WHERE id=?', ['blocked', userId]);
    await pool.query('INSERT INTO blocked_users (user_id,reason) VALUES (?,?)', [userId, reason || '']);
    res.json({ success: true });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

router.post('/unblock', auth, requireAdmin, async (req, res) => {
  try {
    const { userId } = req.body;
    await pool.query('UPDATE users SET status=? WHERE id=?', ['active', userId]);
    await pool.query('DELETE FROM blocked_users WHERE user_id=?', [userId]);
    res.json({ success: true });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

module.exports = router;
