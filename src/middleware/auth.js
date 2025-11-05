const jwt = require('jsonwebtoken');
const { pool } = require('../db');

async function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'No token' });
  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const [rows] = await pool.query('SELECT id,name,email,role,status,isPremium FROM users WHERE id = ?', [decoded.id]);
    if (!rows || rows.length === 0) return res.status(401).json({ error: 'Invalid token' });
    const user = rows[0];
    if (user.status === 'blocked') return res.status(403).json({ error: 'User blocked' });
    req.user = user;
    next();
  } catch (err) {
    console.error(err);
    res.status(401).json({ error: 'Invalid token' });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'No user' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  next();
}

module.exports = { auth, requireAdmin };
