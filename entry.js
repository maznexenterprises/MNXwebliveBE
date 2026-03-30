const express    = require('express');
const router     = express.Router();
const nodemailer = require('nodemailer');
const { v4: uuidv4 } = require('uuid');
const { adminMiddleware } = require('../middleware/auth');

const subscribers = [];

const mailer = () => nodemailer.createTransport({
  host: process.env.EMAIL_HOST, port: parseInt(process.env.EMAIL_PORT)||587,
  secure: false, auth:{ user:process.env.EMAIL_USER, pass:process.env.EMAIL_PASS }
});

// POST /api/entry/submit
router.post('/submit', async (req, res) => {
  const { type, country, countryCode, currency, industry, name, email, newsletter } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });

  subscribers.push({ id:uuidv4(), type, country, countryCode, currency, industry, name, email, newsletter, createdAt: new Date().toISOString() });

  if (process.env.EMAIL_USER) {
    try {
      const t = mailer();
      if (newsletter) {
        await t.sendMail({
          from: process.env.EMAIL_FROM, to: email,
          subject: 'Welcome to Maznex Market Insights',
          html: `<div style="font-family:Arial,sans-serif;max-width:600px">
            <div style="background:#1A1A1A;padding:24px;text-align:center;border-radius:8px 8px 0 0">
              <div style="color:#C9A84C;font-size:22px;font-weight:900">MX · MAZNEX</div>
            </div>
            <div style="background:#fff;padding:28px;border:1px solid #eee;border-radius:0 0 8px 8px">
              <h2>Welcome${name ? ', '+name.split(' ')[0] : ''}!</h2>
              <p style="color:#555;font-size:14px;line-height:1.7">You're now subscribed to <strong>Maznex Market Insights</strong> — weekly executive briefings on global finance, tax, recruitment, and immigration trends.</p>
              <p style="color:#555;font-size:13px"><strong>Profile:</strong> ${type==='company'?'Company':'Individual'} · ${country||'Global'}${industry?' · '+industry:''}</p>
              <a href="https://maznexenterprises.com/insights" style="display:inline-block;background:#C9A84C;color:#1A1A1A;padding:12px 24px;border-radius:6px;font-weight:800;font-size:12px;text-transform:uppercase;text-decoration:none;margin-top:12px">Read Latest Insights →</a>
              <p style="color:#aaa;font-size:11px;margin-top:24px">Maznex Enterprises Ltd · Registered in England & Wales · Co. No. 17104796</p>
            </div></div>`
        });
      }
      await t.sendMail({
        from: process.env.EMAIL_FROM, to: process.env.ADMIN_EMAIL,
        subject: `[Maznex] New ${newsletter?'Subscriber':'Visitor'}: ${name||email}`,
        html: `<h3>New Entry Popup Submission</h3>
               <p><b>Name:</b> ${name||'Not given'}</p><p><b>Email:</b> ${email}</p>
               <p><b>Type:</b> ${type}</p><p><b>Country:</b> ${country} (${currency})</p>
               <p><b>Industry:</b> ${industry||'N/A'}</p><p><b>Newsletter:</b> ${newsletter?'Yes ✅':'No'}</p>`
      });
    } catch(e){ console.error('[Entry Email]', e.message); }
  }
  res.json({ success:true });
});

// GET /api/entry/subscribers (admin only)
router.get('/subscribers', adminMiddleware, (req,res) => {
  res.json({ total: subscribers.length, subscribers });
});

module.exports = router;
