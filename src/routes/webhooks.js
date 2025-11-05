const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');
const { pool } = require('../db');
const router = express.Router();

router.post('/stripe', express.raw({type: 'application/json'}), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  let event;
  try {
    if (webhookSecret) {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } else {
      event = JSON.parse(req.body.toString());
    }
  } catch (err) {
    console.error('Webhook signature verification failed.', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    const userId = paymentIntent.metadata && paymentIntent.metadata.userId;
    if (userId) {
      try {
        // Mark donation as completed if exists
        await pool.query('UPDATE donations SET status=? WHERE stripe_ref=?', ['completed', paymentIntent.id]);
        // Mark user premium if metadata.plan exists
        if (paymentIntent.metadata && paymentIntent.metadata.plan) {
          await pool.query('UPDATE users SET isPremium=1 WHERE id=?', [userId]);
        }
      } catch (err) {
        console.error('Failed to process webhook', err);
      }
    }
  }

  res.json({ received: true });
});

module.exports = router;
