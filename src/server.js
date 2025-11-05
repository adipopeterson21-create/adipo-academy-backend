require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const { init } = require('./db/init');
const authRoutes = require('./routes/auth');
const contentRoutes = require('./routes/content');
const commentsRoutes = require('./routes/comments');
const donationsRoutes = require('./routes/donations');
const subsRoutes = require('./routes/subscriptions');
const adminRoutes = require('./routes/admin');
const usersRoutes = require('./routes/users');
const webhooks = require('./routes/webhooks');

const app = express();

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));

// serve frontend if built
app.use(express.static(path.join(__dirname, '..', '..', 'frontend', 'dist')));

app.use('/api/auth', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/comments', commentsRoutes);
app.use('/api/donations', donationsRoutes);
app.use('/api/subscriptions', subsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/webhooks', webhooks);

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', '..', 'frontend', 'dist', 'index.html'));
});

const PORT = process.env.PORT || 4000;
init().then(()=> {
  app.listen(PORT, () => console.log('Server listening on port', PORT));
}).catch(err=>{
  console.error('Failed to init DB', err);
  process.exit(1);
});
