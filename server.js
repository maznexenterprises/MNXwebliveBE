require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Security Middleware ───────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: [
    'https://maznexenterprises.com',
    'https://www.maznexenterprises.com',
    process.env.FRONTEND_URL || 'http://localhost:3000'
  ],
  credentials: true
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

// Stripe webhook needs raw body BEFORE json parser
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/contact',    require('./routes/contact'));
app.use('/api/payments',   require('./routes/payments'));
app.use('/api/content',    require('./routes/content'));
app.use('/api/jobs',       require('./routes/jobs'));
app.use('/api/candidates', require('./routes/candidates'));
app.use('/api/employers',  require('./routes/employers'));
app.use('/api/admin',      require('./routes/admin'));
app.use('/api/entry',      require('./routes/entry'));

// ─── Health Check ─────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    status: 'Maznex API is live',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: [
      'POST /api/auth/login',
      'POST /api/auth/register',
      'POST /api/contact/send',
      'POST /api/payments/create-checkout',
      'POST /api/payments/webhook',
      'GET  /api/content/packages',
      'GET  /api/content/services',
      'GET  /api/content/insights',
      'GET  /api/jobs',
      'POST /api/candidates/register',
      'POST /api/employers/brief',
      'GET  /api/admin/dashboard'
    ]
  });
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// ─── 404 Handler ──────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// ─── Error Handler ────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message
  });
});

app.listen(PORT, () => {
  console.log(`✅ Maznex API running on port ${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
