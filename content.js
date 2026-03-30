const express = require('express');
const router = express.Router();
const sanity = require('../config/sanity');

// ─── GET /api/content/packages ────────────────────────────────────────────
router.get('/packages', async (req, res) => {
  try {
    const packages = await sanity.fetch(`
      *[_type == "package"] | order(order asc) {
        _id, title, price, interval, description, features, badge, highlighted
      }
    `);
    res.json(packages);
  } catch (err) {
    console.error('[Sanity] packages error:', err.message);
    // Return fallback static data so the site still works
    res.json(getFallbackPackages());
  }
});

// ─── GET /api/content/services ────────────────────────────────────────────
router.get('/services', async (req, res) => {
  try {
    const services = await sanity.fetch(`
      *[_type == "service"] | order(order asc) {
        _id, title, slug, summary, icon, description, features,
        "image": image.asset->url
      }
    `);
    res.json(services);
  } catch (err) {
    console.error('[Sanity] services error:', err.message);
    res.status(500).json({ error: 'Failed to load services' });
  }
});

// ─── GET /api/content/insights ────────────────────────────────────────────
router.get('/insights', async (req, res) => {
  try {
    const { category, limit = 12 } = req.query;
    const filter = category ? `&& category == "${category}"` : '';
    const insights = await sanity.fetch(`
      *[_type == "insight" ${filter}] | order(publishedAt desc) [0...${parseInt(limit)}] {
        _id, title, slug, summary, category, publishedAt, readTime,
        "image": image.asset->url,
        "author": author->{ name, role, "photo": photo.asset->url }
      }
    `);
    res.json(insights);
  } catch (err) {
    console.error('[Sanity] insights error:', err.message);
    res.status(500).json({ error: 'Failed to load insights' });
  }
});

// ─── GET /api/content/insights/:slug ──────────────────────────────────────
router.get('/insights/:slug', async (req, res) => {
  try {
    const insight = await sanity.fetch(`
      *[_type == "insight" && slug.current == $slug][0] {
        _id, title, slug, summary, category, publishedAt, readTime, body,
        "image": image.asset->url,
        "author": author->{ name, role, "photo": photo.asset->url }
      }
    `, { slug: req.params.slug });
    if (!insight) return res.status(404).json({ error: 'Article not found' });
    res.json(insight);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load article' });
  }
});

// ─── GET /api/content/team ────────────────────────────────────────────────
router.get('/team', async (req, res) => {
  try {
    const team = await sanity.fetch(`
      *[_type == "teamMember"] | order(order asc) {
        _id, name, role, bio, linkedin,
        "photo": photo.asset->url
      }
    `);
    res.json(team);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load team' });
  }
});

// ─── GET /api/content/testimonials ────────────────────────────────────────
router.get('/testimonials', async (req, res) => {
  try {
    const testimonials = await sanity.fetch(`
      *[_type == "testimonial"] | order(_createdAt desc) {
        _id, name, role, company, quote, rating
      }
    `);
    res.json(testimonials);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load testimonials' });
  }
});

// ─── Fallback static data (used if Sanity is not configured yet) ──────────
function getFallbackPackages() {
  return [
    { _id: '1', title: 'Starter',     price: 299,  interval: 'month', badge: null,         highlighted: false, features: ['Monthly Bookkeeping', 'Annual Accounts', 'Personal Tax Return'] },
    { _id: '2', title: 'Growth',      price: 599,  interval: 'month', badge: 'Most Popular', highlighted: true,  features: ['Everything in Starter', 'Quarterly VAT Returns', 'Corporate Tax Filing', 'Payroll for 5 Staff'] },
    { _id: '3', title: 'Scale',       price: 1199, interval: 'month', badge: null,          highlighted: false, features: ['Dedicated CFO Advisory', 'Full International Payroll', 'M&A Support'] },
  ];
}

module.exports = router;
