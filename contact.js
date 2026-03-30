const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const { body, validationResult } = require('express-validator');

const createTransporter = () => nodemailer.createTransport({
  host:   process.env.EMAIL_HOST   || 'smtp.gmail.com',
  port:   parseInt(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// ─── POST /api/contact/send ───────────────────────────────────────────────
router.post('/send',
  [
    body('name').notEmpty().trim().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('message').isLength({ min: 10 }).withMessage('Message must be at least 10 characters'),
    body('subject').optional().trim()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, message, subject, company, phone, service } = req.body;
    const transporter = createTransporter();

    try {
      // Email to Maznex admin
      await transporter.sendMail({
        from:    process.env.EMAIL_FROM,
        to:      process.env.ADMIN_EMAIL,
        subject: `[Maznex Enquiry] ${subject || 'New Contact Form Submission'}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f9f9f9;padding:32px;border-radius:8px;">
            <div style="background:#1A1A1A;padding:20px;border-radius:6px;margin-bottom:24px;">
              <h1 style="color:#C9A84C;margin:0;font-size:24px;">Maznex Enterprises</h1>
              <p style="color:#888;margin:4px 0 0;font-size:13px;">New Enquiry Received</p>
            </div>
            <table style="width:100%;border-collapse:collapse;">
              <tr><td style="padding:8px 0;color:#555;font-size:13px;width:120px;"><strong>Name:</strong></td><td style="padding:8px 0;color:#222;font-size:13px;">${name}</td></tr>
              <tr><td style="padding:8px 0;color:#555;font-size:13px;"><strong>Email:</strong></td><td style="padding:8px 0;font-size:13px;"><a href="mailto:${email}" style="color:#C9A84C;">${email}</a></td></tr>
              ${phone   ? `<tr><td style="padding:8px 0;color:#555;font-size:13px;"><strong>Phone:</strong></td><td style="padding:8px 0;color:#222;font-size:13px;">${phone}</td></tr>` : ''}
              ${company ? `<tr><td style="padding:8px 0;color:#555;font-size:13px;"><strong>Company:</strong></td><td style="padding:8px 0;color:#222;font-size:13px;">${company}</td></tr>` : ''}
              ${service ? `<tr><td style="padding:8px 0;color:#555;font-size:13px;"><strong>Service:</strong></td><td style="padding:8px 0;color:#222;font-size:13px;">${service}</td></tr>` : ''}
            </table>
            <div style="background:#fff;border-left:4px solid #C9A84C;padding:16px;margin-top:16px;border-radius:4px;">
              <p style="color:#333;font-size:14px;line-height:1.7;margin:0;">${message.replace(/\n/g, '<br>')}</p>
            </div>
            <p style="color:#aaa;font-size:11px;margin-top:24px;">Sent from maznexenterprises.com at ${new Date().toUTCString()}</p>
          </div>
        `
      });

      // Auto-reply to sender
      await transporter.sendMail({
        from:    process.env.EMAIL_FROM,
        to:      email,
        subject: 'Thank you for contacting Maznex Enterprises',
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
            <div style="background:#1A1A1A;padding:24px;border-radius:8px 8px 0 0;">
              <h1 style="color:#C9A84C;margin:0;font-size:22px;">Maznex Enterprises Ltd</h1>
            </div>
            <div style="background:#fff;padding:32px;border:1px solid #eee;border-radius:0 0 8px 8px;">
              <p style="color:#333;font-size:15px;">Dear ${name},</p>
              <p style="color:#555;font-size:14px;line-height:1.7;">Thank you for reaching out. We have received your enquiry and a member of our team will be in touch within <strong>1 business day</strong>.</p>
              <p style="color:#555;font-size:14px;line-height:1.7;">For urgent matters, you can reach us directly via WhatsApp at <a href="https://wa.me/447424748791" style="color:#C9A84C;">+44 7424 748791</a>.</p>
              <div style="background:#f9f9f9;border-radius:6px;padding:16px;margin:24px 0;">
                <p style="margin:0;font-size:13px;color:#888;">Your message:</p>
                <p style="margin:8px 0 0;font-size:13px;color:#444;font-style:italic;">"${message.substring(0, 200)}${message.length > 200 ? '...' : ''}"</p>
              </div>
              <p style="color:#333;font-size:14px;">Kind regards,<br><strong style="color:#1A1A1A;">The Maznex Team</strong></p>
              <hr style="border:none;border-top:1px solid #eee;margin:24px 0;">
              <p style="color:#aaa;font-size:11px;margin:0;">Maznex Enterprises Ltd · Registered in England & Wales · Co. No. 17104796</p>
            </div>
          </div>
        `
      });

      res.json({ success: true, message: 'Your message has been sent. We will be in touch shortly.' });
    } catch (err) {
      console.error('[Contact Email Error]', err.message);
      res.status(500).json({ error: 'Failed to send message. Please try WhatsApp or email directly.' });
    }
  }
);

// ─── POST /api/contact/book-call ──────────────────────────────────────────
router.post('/book-call',
  [
    body('name').notEmpty().trim(),
    body('email').isEmail().normalizeEmail(),
    body('date').notEmpty(),
    body('time').notEmpty()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, date, time, service, notes } = req.body;
    const transporter = createTransporter();

    try {
      await transporter.sendMail({
        from:    process.env.EMAIL_FROM,
        to:      process.env.ADMIN_EMAIL,
        subject: `[Maznex Call Booking] ${name} - ${date} at ${time}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;">
            <h2 style="color:#C9A84C;">New Call Booking</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
            <p><strong>Date:</strong> ${date}</p>
            <p><strong>Time:</strong> ${time}</p>
            ${service ? `<p><strong>Service:</strong> ${service}</p>` : ''}
            ${notes   ? `<p><strong>Notes:</strong> ${notes}</p>` : ''}
          </div>
        `
      });
      res.json({ success: true, message: 'Call booking confirmed. We will email you a confirmation.' });
    } catch (err) {
      res.status(500).json({ error: 'Booking failed. Please contact us directly.' });
    }
  }
);

module.exports = router;
