const express = require('express');
const { pool } = require('../db');
const { auth } = require('../middleware/auth');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');
const router = express.Router();

router.post('/subscribe', auth, async (req, res) => {
  try {
    const { plan } = req.body;
    if (!['monthly','yearly'].includes(plan)) return res.status(400).json({ error: 'Invalid plan' });
    // placeholder: create payment intent and set subscription dates
    const amount = plan === 'monthly' ? 500 : 5000;
    const pi = await stripe.paymentIntents.create({ amount, currency: 'usd', metadata: { userId: req.user.id, plan }});
    const start = new Date();
    const end = new Date();
    end.setMonth(end.getMonth() + (plan === 'monthly' ? 1 : 12));
    await pool.query('INSERT INTO subscriptions (user_id,plan,status,start_date,end_date) VALUES (?,?,?,?,?)', [req.user.id, plan, 'active', start.toISOString().slice(0,10), end.toISOString().slice(0,10)]);
    res.json({ clientSecret: pi.client_secret });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

router.get('/my', auth, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM subscriptions WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

module.exports = router;
