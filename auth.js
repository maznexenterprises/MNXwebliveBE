const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');

// In-memory user store (replace with a real DB like MongoDB/PostgreSQL in production)
// For Vercel serverless, use a database. For now this demonstrates the structure.
const users = [];

// Seed admin user on startup
const adminEmail = process.env.ADMIN_EMAIL_LOGIN || 'admin@maznexenterprises.com';
const adminPass  = process.env.ADMIN_PASSWORD   || 'MaznexAdmin2024!';
bcrypt.hash(adminPass, 10).then(hash => {
  users.push({ id: '1', email: adminEmail, password: hash, role: 'admin', name: 'Maznex Admin' });
  console.log('✅ Admin user seeded');
});

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// ─── POST /api/auth/login ──────────────────────────────────────────────────
router.post('/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    const user = users.find(u => u.email === email);
    if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password.' });

    const token = generateToken(user);
    res.json({
      success: true,
      token,
      user: { id: user.id, email: user.email, role: user.role, name: user.name }
    });
  }
);

// ─── POST /api/auth/register (candidate/employer self-registration) ────────
router.post('/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('name').notEmpty().trim(),
    body('role').isIn(['candidate', 'employer']).withMessage('Role must be candidate or employer')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password, name, role } = req.body;
    if (users.find(u => u.email === email)) {
      return res.status(409).json({ error: 'Email already registered.' });
    }

    const hash = await bcrypt.hash(password, 10);
    const newUser = {
      id: require('uuid').v4(),
      email, name, role,
      password: hash,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);

    const token = generateToken(newUser);
    res.status(201).json({
      success: true,
      token,
      user: { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name }
    });
  }
);

// ─── GET /api/auth/me ─────────────────────────────────────────────────────
router.get('/me', require('../middleware/auth').authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
