const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const { body, validationResult } = require('express-validator');
const { adminMiddleware } = require('../middleware/auth');

const employers = [];
const createTransporter = () => nodemailer.createTransport({
  host: process.env.EMAIL_HOST, port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: false, auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

// ─── POST /api/employers/brief ────────────────────────────────────────────
router.post('/brief',
  [
    body('companyName').notEmpty().trim(),
    body('contactName').notEmpty().trim(),
    body('contactEmail').isEmail().normalizeEmail(),
    body('contactPhone').notEmpty(),
    body('roleTitle').notEmpty().trim(),
    body('sector').notEmpty(),
    body('location').notEmpty(),
    body('salaryRange').notEmpty(),
    body('startDate').notEmpty()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const {
      companyName, contactName, contactEmail, contactPhone,
      roleTitle, sector, location, salaryRange, startDate,
      jobType, description, requirements, benefits, packageTier, notes
    } = req.body;

    const brief = {
      id: require('uuid').v4(),
      companyName, contactName, contactEmail, contactPhone,
      roleTitle, sector, location, salaryRange, startDate,
      jobType: jobType || 'Full-time',
      description, requirements, benefits, packageTier, notes,
      status: 'new',
      submittedAt: new Date().toISOString()
    };
    employers.push(brief);

    try {
      const transporter = createTransporter();
      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to:   process.env.ADMIN_EMAIL,
        subject: `[Maznex] New Job Brief: ${roleTitle} at ${companyName}`,
        html: `<h3>New Employer Job Brief</h3>
               <p><strong>Company:</strong> ${companyName}</p>
               <p><strong>Contact:</strong> ${contactName} — <a href="mailto:${contactEmail}">${contactEmail}</a></p>
               <p><strong>Phone:</strong> ${contactPhone}</p>
               <p><strong>Role:</strong> ${roleTitle}</p>
               <p><strong>Sector:</strong> ${sector}</p>
               <p><strong>Location:</strong> ${location}</p>
               <p><strong>Salary:</strong> ${salaryRange}</p>
               <p><strong>Start Date:</strong> ${startDate}</p>
               <p><strong>Package Tier:</strong> ${packageTier || 'Not specified'}</p>
               ${description ? `<p><strong>Description:</strong> ${description}</p>` : ''}
               ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ''}`
      });
      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to:   contactEmail,
        subject: `Maznex — Job Brief Received: ${roleTitle}`,
        html: `<div style="font-family:Arial,sans-serif;">
               <h2 style="color:#C9A84C;">Job Brief Received</h2>
               <p>Dear ${contactName},</p>
               <p>Thank you for submitting your recruitment brief for <strong>${roleTitle}</strong> at <strong>${companyName}</strong>.</p>
               <p>Our specialist consultant will review your brief and contact you within 1 business day to discuss your requirements and begin the search.</p>
               <p>Best regards,<br><strong>Maznex Recruitment Team</strong></p></div>`
      });
    } catch (emailErr) {
      console.error('[Employer Email Error]', emailErr.message);
    }

    res.status(201).json({ success: true, briefId: brief.id, message: 'Brief submitted. Our consultant will be in touch within 1 business day.' });
  }
);

// ─── GET /api/employers (admin only) ──────────────────────────────────────
router.get('/', adminMiddleware, (req, res) => {
  const { status } = req.query;
  const result = status ? employers.filter(e => e.status === status) : employers;
  res.json({ total: result.length, employers: result });
});

module.exports = router;
