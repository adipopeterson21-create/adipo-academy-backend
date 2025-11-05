const express = require('express');
const { pool } = require('../db');
const { auth } = require('../middleware/auth');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');
const router = express.Router();

router.post('/donate', auth, async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ error: 'Invalid amount' });
    // create stripe payment intent (test placeholder)
    const pi = await stripe.paymentIntents.create({ amount: Math.round(amount*100), currency: 'usd', metadata: { userId: req.user.id }});
    // store pending record
    const [r] = await pool.query('INSERT INTO donations (user_id,amount,status,stripe_ref) VALUES (?,?,?,?)', [req.user.id, amount, 'pending', pi.id]);
    res.json({ clientSecret: pi.client_secret, donationId: r.insertId });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

router.get('/list', auth, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT d.*, u.name as userName FROM donations d LEFT JOIN users u ON d.user_id = u.id ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

module.exports = router;
