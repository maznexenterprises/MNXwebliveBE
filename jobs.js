const express = require('express');
const router = express.Router();
const sanity = require('../config/sanity');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// ─── GET /api/jobs ────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { sector, location, type, search, limit = 20, page = 1 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let filter = '*[_type == "job" && status == "active"';
    if (sector)   filter += ` && sector == "${sector}"`;
    if (location) filter += ` && location match "${location}*"`;
    if (type)     filter += ` && jobType == "${type}"`;
    if (search)   filter += ` && (title match "${search}*" || description match "${search}*")`;
    filter += ']';

    const jobs = await sanity.fetch(`
      ${filter} | order(publishedAt desc) [${offset}...${offset + parseInt(limit)}] {
        _id, title, sector, location, jobType, salaryRange, summary,
        publishedAt, featured, urgent,
        "slug": slug.current
      }
    `);
    res.json(jobs);
  } catch (err) {
    console.error('[Sanity] jobs error:', err.message);
    // Return sample jobs so the page renders
    res.json(getFallbackJobs());
  }
});

// ─── GET /api/jobs/:id ────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const job = await sanity.fetch(`
      *[_type == "job" && (_id == $id || slug.current == $id)][0] {
        _id, title, sector, location, jobType, salaryRange, description,
        requirements, benefits, publishedAt, "slug": slug.current
      }
    `, { id: req.params.id });
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load job' });
  }
});

// ─── POST /api/jobs (admin only) ──────────────────────────────────────────
router.post('/', adminMiddleware, async (req, res) => {
  try {
    const { title, sector, location, jobType, salaryRange, description, requirements } = req.body;
    const doc = await sanity.create({
      _type: 'job',
      title, sector, location, jobType, salaryRange, description, requirements,
      status: 'active',
      publishedAt: new Date().toISOString()
    });
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create job' });
  }
});

// ─── DELETE /api/jobs/:id (admin only) ────────────────────────────────────
router.delete('/:id', adminMiddleware, async (req, res) => {
  try {
    await sanity.delete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete job' });
  }
});

function getFallbackJobs() {
  return [
    { _id: '1', title: 'Senior Financial Accountant', sector: 'Finance', location: 'London, UK', jobType: 'Full-time', salaryRange: '£55,000 - £70,000', summary: 'ACCA/ACA qualified accountant for a growing international firm.', publishedAt: new Date().toISOString(), featured: true },
    { _id: '2', title: 'Tax Manager – International', sector: 'Tax', location: 'Manchester, UK', jobType: 'Full-time', salaryRange: '£65,000 - £80,000', summary: 'Lead cross-border tax strategy for a global client portfolio.', publishedAt: new Date().toISOString(), featured: false },
    { _id: '3', title: 'Audit Senior', sector: 'Audit', location: 'Dubai, UAE', jobType: 'Full-time', salaryRange: 'AED 180,000 - 220,000', summary: 'Big 4 experience required. Fast-track progression available.', publishedAt: new Date().toISOString(), featured: true },
    { _id: '4', title: 'Finance Director', sector: 'Finance', location: 'Toronto, Canada', jobType: 'Full-time', salaryRange: 'CAD 130,000 - 160,000', summary: 'CPA required. Reporting to CEO of a $50M revenue business.', publishedAt: new Date().toISOString(), featured: false },
  ];
}

module.exports = router;
