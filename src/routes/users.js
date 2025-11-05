const express = require('express');
const { pool } = require('../db');
const { auth } = require('../middleware/auth');
const router = express.Router();

router.get('/me', auth, async (req, res) => {
  res.json(req.user);
});

module.exports = router;
