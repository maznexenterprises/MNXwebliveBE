/**
 * ============================================================
 *  MAZNEX ENTERPRISES LTD — STRIPE PRODUCTS REFERENCE
 *  maznexenterprises.com
 * ============================================================
 *
 *  This file documents all Stripe Pricing Tables and Products
 *  integrated into the Maznex website.
 *
 *  PUBLISHABLE KEY (safe to use in frontend code):
 *  pk_live_51TDFXn6BHwJwZy9ilDwK1VkmbPhNf0ilECLCFd7UPWLDiItx2oLu2EpAv1AFbz6MBwmPRkNMnDjE9Y3PoYmVng2i00Emu102AA
 *
 *  SECRET KEY: store in Vercel → Settings → Environment Variables
 *  as STRIPE_SECRET_KEY — never put it in any file.
 * ============================================================
 */

const STRIPE_CONFIG = {

  publishableKey: 'pk_live_51TDFXn6BHwJwZy9ilDwK1VkmbPhNf0ilECLCFd7UPWLDiItx2oLu2EpAv1AFbz6MBwmPRkNMnDjE9Y3PoYmVng2i00Emu102AA',

  // ─── Pricing Tables ────────────────────────────────────────
  pricingTables: {

    /**
     * PRODUCT 1 — Accounting, Tax & Audit Services
     * Page: maznexenterprises.com/packages
     * Embed code:
     *   <script async src="https://js.stripe.com/v3/pricing-table.js"></script>
     *   <stripe-pricing-table
     *     pricing-table-id="prctbl_1TGIOW6BHwJwZy9iIZCDTvjt"
     *     publishable-key="pk_live_51TDFXn6BHwJwZy9i...Emu102AA">
     *   </stripe-pricing-table>
     */
    financial: {
      id:          'prctbl_1TGIOW6BHwJwZy9iIZCDTvjt',
      name:        'Accounting, Tax & Audit Services',
      page:        '/packages',
      description: 'Monthly subscription tiers for financial services'
    },

    /**
     * PRODUCT 2 — Recruitment Services
     * Page: maznexenterprises.com/recruitment-packages
     * Embed code:
     *   <script async src="https://js.stripe.com/v3/pricing-table.js"></script>
     *   <stripe-pricing-table
     *     pricing-table-id="prctbl_1TGKMT6BHwJwZy9iTZHIkUI0"
     *     publishable-key="pk_live_51TDFXn6BHwJwZy9i...Emu102AA">
     *   </stripe-pricing-table>
     */
    recruitment: {
      id:          'prctbl_1TGKMT6BHwJwZy9iTZHIkUI0',
      name:        'Recruitment Services',
      page:        '/recruitment-packages',
      description: 'One-time and retainer packages for finance & tax recruitment'
    },

  },

  // ─── Package Definitions (synced with Stripe Dashboard) ───
  packages: {

    // Financial / Accounting Packages
    financial: [
      {
        id:           'fin-starter',
        name:         'Starter',
        price_gbp:    299,
        interval:     'month',
        description:  'Foundation package for small businesses',
        features: [
          'Monthly Bookkeeping',
          'Annual Accounts',
          'Personal Tax Return',
          'Basic Tax Compliance',
          'Single Entity Management'
        ]
      },
      {
        id:           'fin-growth',
        name:         'Growth',
        price_gbp:    599,
        interval:     'month',
        badge:        'Most Popular',
        description:  'Expansion package for growing businesses',
        features: [
          'Everything in Starter',
          'Quarterly VAT Returns',
          'Corporate Tax Filing',
          'Payroll for 5 Staff',
          'Quarterly Strategy Calls'
        ]
      },
      {
        id:           'fin-scale',
        name:         'Scale',
        price_gbp:    1199,
        interval:     'month',
        description:  'Enterprise package for international operations',
        features: [
          'Dedicated CFO Advisory',
          'Full International Payroll',
          'M&A Support',
          'Multi-Entity Management',
          'Priority Support'
        ]
      },
    ],

    // Recruitment Packages
    recruitment: [
      {
        id:           'rec-essential',
        name:         'Essential',
        description:  'Single placement, junior to mid-level finance roles',
        interval:     'one_time'
      },
      {
        id:           'rec-professional',
        name:         'Professional',
        description:  'Up to 3 placements, senior finance roles',
        interval:     'one_time'
      },
      {
        id:           'rec-elite',
        name:         'Elite',
        description:  'Unlimited placements, C-Suite & executive roles, dedicated consultant',
        interval:     'one_time'
      },
    ],

  },

  // ─── Webhook Events to Listen For ─────────────────────────
  // Add these in Stripe Dashboard → Developers → Webhooks
  // Endpoint: https://YOUR-BACKEND.vercel.app/api/payments/webhook
  webhookEvents: [
    'checkout.session.completed',
    'customer.subscription.created',
    'customer.subscription.updated',
    'customer.subscription.deleted',
    'invoice.payment_succeeded',
    'invoice.payment_failed',
  ],

  // ─── Success / Cancel URLs ─────────────────────────────────
  urls: {
    financialSuccess:    'https://maznexenterprises.com/checkout-success',
    financialCancel:     'https://maznexenterprises.com/packages',
    recruitmentSuccess:  'https://maznexenterprises.com/checkout-success',
    recruitmentCancel:   'https://maznexenterprises.com/recruitment-packages',
  },

};

module.exports = STRIPE_CONFIG;
