const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const { body, validationResult } = require('express-validator');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// In-memory store (replace with DB in production)
const candidates = [];

const createTransporter = () => nodemailer.createTransport({
  host: process.env.EMAIL_HOST, port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: false, auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

// ─── POST /api/candidates/register ───────────────────────────────────────
router.post('/register',
  [
    body('fullName').notEmpty().trim(),
    body('email').isEmail().normalizeEmail(),
    body('phone').notEmpty(),
    body('currentRole').notEmpty(),
    body('yearsExperience').isNumeric(),
    body('targetRoles').isArray().notEmpty(),
    body('qualifications').isArray()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { fullName, email, phone, currentRole, yearsExperience, targetRoles, qualifications, locations, salaryExpectation, availability, linkedIn, notes } = req.body;

    const existing = candidates.find(c => c.email === email);
    if (existing) return res.status(409).json({ error: 'Email already registered.' });

    const candidate = {
      id: require('uuid').v4(),
      fullName, email, phone, currentRole,
      yearsExperience: parseInt(yearsExperience),
      targetRoles, qualifications,
      locations: locations || [],
      salaryExpectation, availability, linkedIn, notes,
      status: 'active',
      registeredAt: new Date().toISOString()
    };
    candidates.push(candidate);

    // Notify admin + send confirmation
    try {
      const transporter = createTransporter();
      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to:   process.env.ADMIN_EMAIL,
        subject: `[Maznex Recruitment] New Candidate: ${fullName}`,
        html: `<h3>New Candidate Registration</h3>
               <p><strong>Name:</strong> ${fullName}</p>
               <p><strong>Email:</strong> ${email}</p>
               <p><strong>Phone:</strong> ${phone}</p>
               <p><strong>Current Role:</strong> ${currentRole}</p>
               <p><strong>Experience:</strong> ${yearsExperience} years</p>
               <p><strong>Target Roles:</strong> ${targetRoles.join(', ')}</p>
               <p><strong>Qualifications:</strong> ${qualifications.join(', ')}</p>
               <p><strong>Salary:</strong> ${salaryExpectation || 'Not specified'}</p>`
      });
      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to:   email,
        subject: 'Welcome to Maznex Recruitment — Registration Confirmed',
        html: `<div style="font-family:Arial,sans-serif;">
               <h2 style="color:#C9A84C;">Registration Confirmed</h2>
               <p>Dear ${fullName},</p>
               <p>Thank you for registering with Maznex Finance & Tax Recruitment. Your profile is now active and our specialist consultants will review it within 2 business days.</p>
               <p>We will reach out when we identify roles that match your profile.</p>
               <p>Best regards,<br><strong>Maznex Recruitment Team</strong></p></div>`
      });
    } catch (emailErr) {
      console.error('[Candidate Email Error]', emailErr.message);
    }

    res.status(201).json({ success: true, candidateId: candidate.id, message: 'Registration successful. Our team will be in touch.' });
  }
);

// ─── GET /api/candidates (admin only) ────────────────────────────────────
router.get('/', adminMiddleware, (req, res) => {
  const { status, search } = req.query;
  let result = candidates;
  if (status) result = result.filter(c => c.status === status);
  if (search) result = result.filter(c =>
    c.fullName.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );
  res.json({ total: result.length, candidates: result });
});

// ─── GET /api/candidates/:id (admin only) ────────────────────────────────
router.get('/:id', adminMiddleware, (req, res) => {
  const candidate = candidates.find(c => c.id === req.params.id);
  if (!candidate) return res.status(404).json({ error: 'Candidate not found' });
  res.json(candidate);
});

module.exports = router;
