const express = require('express');
const router  = express.Router();
const stripe  = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { body, validationResult } = require('express-validator');
const STRIPE  = require('../stripe-products');

// ─── GET /api/payments/config ─────────────────────────────────────────────
// Returns all public Stripe config for frontend use
router.get('/config', (req, res) => {
  res.json({
    publishableKey:            STRIPE.publishableKey,
    financialPricingTableId:   STRIPE.pricingTables.financial.id,
    recruitmentPricingTableId: STRIPE.pricingTables.recruitment.id,
    packages:                  STRIPE.packages,
    mode: process.env.STRIPE_SECRET_KEY?.startsWith('sk_live') ? 'live' : 'test'
  });
});

// ─── GET /api/payments/packages ───────────────────────────────────────────
router.get('/packages', (req, res) => {
  const { type } = req.query; // ?type=financial or ?type=recruitment
  if (type && STRIPE.packages[type]) {
    return res.json(STRIPE.packages[type]);
  }
  res.json(STRIPE.packages);
});

// ─── POST /api/payments/create-checkout ───────────────────────────────────
router.post('/create-checkout',
  [
    body('packageId').notEmpty().withMessage('Package ID required'),
    body('customerEmail').isEmail().normalizeEmail(),
    body('customerName').notEmpty().trim()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { packageId, customerEmail, customerName } = req.body;

    // Find package across both categories
    const allPkgs = [...STRIPE.packages.financial, ...STRIPE.packages.recruitment];
    const pkg = allPkgs.find(p => p.id === packageId);
    if (!pkg) return res.status(400).json({ error: 'Invalid package ID' });

    const isFinancial = STRIPE.packages.financial.some(p => p.id === packageId);
    const successUrl  = isFinancial ? STRIPE.urls.financialSuccess   : STRIPE.urls.recruitmentSuccess;
    const cancelUrl   = isFinancial ? STRIPE.urls.financialCancel     : STRIPE.urls.recruitmentCancel;

    try {
      let session;

      if (pkg.interval === 'month') {
        const price = await stripe.prices.create({
          unit_amount: pkg.price_gbp * 100,
          currency: 'gbp',
          recurring: { interval: 'month' },
          product_data: { name: pkg.name, description: pkg.description }
        });
        session = await stripe.checkout.sessions.create({
          mode: 'subscription',
          payment_method_types: ['card'],
          line_items: [{ price: price.id, quantity: 1 }],
          customer_email: customerEmail,
          metadata: { packageId, customerName },
          success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}&package=${packageId}`,
          cancel_url:  cancelUrl
        });
      } else {
        session = await stripe.checkout.sessions.create({
          mode: 'payment',
          payment_method_types: ['card'],
          line_items: [{
            price_data: {
              currency: 'gbp',
              product_data: { name: pkg.name, description: pkg.description },
              unit_amount: pkg.price_gbp * 100
            },
            quantity: 1
          }],
          customer_email: customerEmail,
          metadata: { packageId, customerName },
          success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}&package=${packageId}`,
          cancel_url:  cancelUrl
        });
      }

      res.json({ url: session.url, sessionId: session.id });
    } catch (err) {
      console.error('[Stripe Checkout Error]', err.message);
      res.status(500).json({ error: 'Payment session failed. Please try again.' });
    }
  }
);

// ─── POST /api/payments/webhook ───────────────────────────────────────────
router.post('/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('[Webhook Signature Error]', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const s = event.data.object;
      console.log(`✅ Payment SUCCESS | ${s.customer_email} | £${(s.amount_total / 100).toFixed(2)} | ${s.metadata?.packageId}`);
      break;
    }
    case 'customer.subscription.created':
      console.log(`🔔 Subscription created: ${event.data.object.id}`); break;
    case 'customer.subscription.updated':
      console.log(`🔄 Subscription updated: ${event.data.object.id}`); break;
    case 'customer.subscription.deleted':
      console.log(`❌ Subscription cancelled: ${event.data.object.id}`); break;
    case 'invoice.payment_succeeded':
      console.log(`💰 Invoice paid: ${event.data.object.customer_email}`); break;
    case 'invoice.payment_failed':
      console.log(`⚠️  Payment failed: ${event.data.object.customer_email}`); break;
    default:
      console.log(`[Webhook] ${event.type}`);
  }

  res.json({ received: true });
});

// ─── GET /api/payments/verify/:sessionId ──────────────────────────────────
router.get('/verify/:sessionId', async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);
    res.json({
      success:       session.payment_status === 'paid',
      customerEmail: session.customer_email,
      customerName:  session.customer_details?.name,
      packageId:     session.metadata?.packageId,
      amountPaid:    session.amount_total,
      displayAmount: `£${((session.amount_total || 0) / 100).toFixed(2)}`
    });
  } catch (err) {
    res.status(404).json({ error: 'Session not found.' });
  }
});

module.exports = router;
