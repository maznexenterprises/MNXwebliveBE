# Maznex Enterprises Ltd — Full Backend API

A complete Node.js + Express backend with Sanity CMS, Stripe payments, email, and authentication. Deployable to Vercel in minutes.

---

## 📁 Project Structure

```
maznex-backend/
├── server.js                  ← Main entry point
├── package.json
├── vercel.json                ← Vercel deployment config
├── .env.example               ← Copy this to .env
├── .gitignore
├── middleware/
│   └── auth.js                ← JWT auth + admin guard
├── routes/
│   ├── auth.js                ← Login, register, /me
│   ├── contact.js             ← Contact form + book-a-call
│   ├── payments.js            ← Stripe checkout + webhooks
│   ├── content.js             ← Sanity CMS: packages, services, insights
│   ├── jobs.js                ← Job listings CRUD
│   ├── candidates.js          ← Candidate registration
│   ├── employers.js           ← Employer job briefs
│   └── admin.js               ← Admin dashboard stats
├── config/
│   └── sanity.js              ← Sanity client setup
└── sanity/
    └── schemas.js             ← All Sanity content schemas
```

---

## 🚀 STEP 1 — Upload to GitHub

1. Create a **new repository** on [github.com](https://github.com) — call it `maznex-backend`
2. Do **not** initialise with README (you already have one)
3. On your computer, open terminal in the `maznex-backend` folder:

```bash
git init
git add .
git commit -m "Initial Maznex backend"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/maznex-backend.git
git push -u origin main
```

> Replace `YOUR_USERNAME` with your actual GitHub username.

---

## 🚀 STEP 2 — Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project**
2. Select **Import Git Repository** → choose `maznex-backend`
3. Vercel auto-detects Node.js — click **Deploy**
4. Once deployed, your API URL will be something like:
   `https://maznex-backend.vercel.app`

---

## 🔑 STEP 3 — Set Environment Variables in Vercel

In Vercel → your project → **Settings → Environment Variables**, add each of these:

| Variable | Value |
|----------|-------|
| `NODE_ENV` | `production` |
| `FRONTEND_URL` | `https://maznexenterprises.com` |
| `JWT_SECRET` | Any long random string (e.g. 64 chars) |
| `JWT_EXPIRES_IN` | `7d` |
| `STRIPE_SECRET_KEY` | From Stripe Dashboard |
| `STRIPE_PUBLISHABLE_KEY` | From Stripe Dashboard |
| `STRIPE_WEBHOOK_SECRET` | From Stripe → Webhooks |
| `SANITY_PROJECT_ID` | From Sanity project settings |
| `SANITY_DATASET` | `production` |
| `SANITY_API_TOKEN` | From Sanity → API → Tokens |
| `EMAIL_HOST` | `smtp.gmail.com` |
| `EMAIL_PORT` | `587` |
| `EMAIL_USER` | `info@maznexenterprises.com` |
| `EMAIL_PASS` | Gmail App Password (see below) |
| `EMAIL_FROM` | `Maznex Enterprises <info@maznexenterprises.com>` |
| `ADMIN_EMAIL` | `noushadnadirali.nn@gmail.com` |
| `ADMIN_EMAIL_LOGIN` | `admin@maznexenterprises.com` |
| `ADMIN_PASSWORD` | A strong password of your choice |

After adding variables → **Redeploy** the project.

---

## 📧 STEP 4 — Set Up Gmail App Password (for contact form emails)

If using Gmail:

1. Go to [myaccount.google.com](https://myaccount.google.com)
2. Security → **2-Step Verification** → enable it
3. Then search for **"App Passwords"**
4. Create a new App Password → select **Mail** → **Other** → name it `Maznex`
5. Copy the 16-character password → paste into `EMAIL_PASS` in Vercel

---

## 💳 STEP 5 — Set Up Stripe

1. Go to [dashboard.stripe.com](https://dashboard.stripe.com)
2. **Developers → API Keys** → copy your Secret Key and Publishable Key
3. **Developers → Webhooks → Add endpoint**:
   - URL: `https://maznex-backend.vercel.app/api/payments/webhook`
   - Events to listen for:
     - `checkout.session.completed`
     - `customer.subscription.deleted`
     - `invoice.payment_failed`
4. Copy the **Signing Secret** → paste into `STRIPE_WEBHOOK_SECRET` in Vercel

---

## 🎨 STEP 6 — Set Up Sanity CMS

### Create Sanity Project

1. Go to [sanity.io](https://sanity.io) → sign up / log in
2. Click **Create new project** → name it `Maznex`
3. Choose dataset: `production`
4. Copy your **Project ID** from project settings

### Get API Token

1. In Sanity → project → **API → Tokens**
2. Click **Add API token** → name it `Maznex Backend`
3. Set permissions to **Editor**
4. Copy the token → paste into `SANITY_API_TOKEN` in Vercel

### Add Your Schemas

1. Install Sanity Studio locally:
```bash
npm create sanity@latest -- --project YOUR_PROJECT_ID --dataset production --template clean
```
2. Open the generated project → find `schemaTypes/` folder
3. Copy the schemas from `sanity/schemas.js` in this backend into individual files:
   - `schemaTypes/package.js` — for Service Packages
   - `schemaTypes/service.js` — for Services
   - `schemaTypes/insight.js` — for Blog/Insights
   - `schemaTypes/job.js` — for Job Listings
   - `schemaTypes/teamMember.js` — for Team
   - `schemaTypes/testimonial.js` — for Testimonials
4. Deploy your Studio: `npx sanity deploy`
5. Access your CMS at: `https://YOUR_PROJECT.sanity.studio`

### What You Can Manage in Sanity

| Content Type | What It Controls |
|---|---|
| **Packages** | Pricing tiers, features, prices on /packages |
| **Services** | Service descriptions on /services |
| **Insights** | Blog articles on /insights |
| **Jobs** | Job listings on /jobs |
| **Team Members** | Team section on homepage |
| **Testimonials** | Client reviews on homepage |

---

## 🔗 STEP 7 — Connect Frontend to Backend

Add this snippet to your frontend HTML pages (before `</body>`) to wire up the contact form:

```html
<script>
const API = 'https://maznex-backend.vercel.app';

// Contact form submission
document.querySelector('#contact-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  const res = await fetch(`${API}/api/contact/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const result = await res.json();
  alert(result.success ? '✅ Message sent!' : '❌ ' + result.error);
});

// Load packages dynamically from Sanity
async function loadPackages() {
  const res = await fetch(`${API}/api/content/packages`);
  const packages = await res.json();
  // Render packages into your page...
  console.log('Packages:', packages);
}
loadPackages();
</script>
```

---

## 📡 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/login` | Login → returns JWT token |
| `POST` | `/api/auth/register` | Register candidate/employer |
| `GET`  | `/api/auth/me` | Get current user (requires token) |

### Contact
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/contact/send` | Send contact form email |
| `POST` | `/api/contact/book-call` | Book a consultation call |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/payments/create-checkout` | Create Stripe checkout session |
| `GET`  | `/api/payments/packages` | List all packages with prices |
| `GET`  | `/api/payments/verify/:sessionId` | Verify payment after checkout |
| `POST` | `/api/payments/webhook` | Stripe webhook handler |

### Content (Sanity)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/api/content/packages` | Get service packages |
| `GET`  | `/api/content/services` | Get all services |
| `GET`  | `/api/content/insights` | Get blog/insights |
| `GET`  | `/api/content/insights/:slug` | Get single article |
| `GET`  | `/api/content/team` | Get team members |
| `GET`  | `/api/content/testimonials` | Get testimonials |

### Jobs
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/api/jobs` | List jobs (filter by sector, location) |
| `GET`  | `/api/jobs/:id` | Get single job |
| `POST` | `/api/jobs` | Create job (admin only) |
| `DELETE` | `/api/jobs/:id` | Delete job (admin only) |

### Candidates & Employers
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/candidates/register` | Register as candidate |
| `GET`  | `/api/candidates` | List candidates (admin only) |
| `POST` | `/api/employers/brief` | Submit job brief |
| `GET`  | `/api/employers` | List employer briefs (admin only) |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/api/admin/dashboard` | Dashboard stats (admin only) |
| `GET`  | `/api/admin/settings` | System settings (admin only) |

---

## 🧪 Test the API

Once deployed, open your browser and visit:

```
https://maznex-backend.vercel.app/
```

You should see a JSON response listing all available endpoints. That confirms it's working.

---

## 🛡️ Security Features

- **Helmet.js** — HTTP security headers
- **Rate limiting** — 100 requests per 15 minutes per IP
- **CORS** — Only allows requests from maznexenterprises.com
- **JWT** — Signed tokens with expiry for auth
- **Input validation** — All inputs validated with express-validator
- **Stripe webhooks** — Signature verified to prevent fraud

---

## ⚡ Quick Commands

```bash
# Run locally for testing
npm install
cp .env.example .env
# Fill in your .env values, then:
npm run dev

# Test contact form locally
curl -X POST http://localhost:3001/api/contact/send \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","message":"Hello Maznex team"}'
```

---

## 📞 Support

WhatsApp: +44 7424 748791
Email: noushadnadirali.nn@gmail.com
