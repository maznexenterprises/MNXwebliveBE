const express = require('express');
const router = express.Router();
const { adminMiddleware } = require('../middleware/auth');

// All admin routes require admin role
router.use(adminMiddleware);

// ─── GET /api/admin/dashboard ─────────────────────────────────────────────
router.get('/dashboard', (req, res) => {
  // In production, these come from your database
  res.json({
    stats: {
      totalCandidates:   require('./candidates').length || 0,
      totalEmployers:    0,
      activeJobs:        4,
      monthlyRevenue:    0,
      newEnquiriesToday: 0,
      placementsThisMonth: 0,
    },
    recentActivity: [
      { type: 'candidate', message: 'New candidate registration', time: new Date().toISOString() },
      { type: 'payment',   message: 'Package payment received',  time: new Date().toISOString() },
    ],
    systemStatus: {
      sanity: process.env.SANITY_PROJECT_ID ? 'connected' : 'not configured',
      stripe: process.env.STRIPE_SECRET_KEY ? 'connected' : 'not configured',
      email:  process.env.EMAIL_USER        ? 'connected' : 'not configured',
    }
  });
});

// ─── GET /api/admin/settings ──────────────────────────────────────────────
router.get('/settings', (req, res) => {
  res.json({
    siteName:    'Maznex Enterprises Ltd',
    contactEmail: process.env.ADMIN_EMAIL,
    stripeMode:  process.env.STRIPE_SECRET_KEY?.startsWith('sk_live') ? 'live' : 'test',
    sanityProject: process.env.SANITY_PROJECT_ID || 'not configured',
    version:     '1.0.0'
  });
});

module.exports = router;
