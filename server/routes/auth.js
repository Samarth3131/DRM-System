const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { requireAuth, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Serialize a DB row into a clean user object (no password_hash) */
const parseUser = (row) => {
  if (!row) return null;
  return {
    id:            row.id,
    email:         row.email,
    full_name:     row.full_name || '',
    role:          row.role || 'user',
    admin_password: row.admin_password || '',
    companies:     JSON.parse(row.companies  || '[]'),
    departments:   JSON.parse(row.departments || '[]'),
    locations:     JSON.parse(row.locations  || '[]'),
    active:        row.active === 1,
    created_date:  row.created_date,
    updated_date:  row.updated_date,
  };
};

// ─── POST /api/auth/register ─────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  const { email, password, full_name } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase().trim());
  if (existing) {
    return res.status(400).json({ error: 'An account with this email already exists.' });
  }

  const hash = await bcrypt.hash(password, 10);
  const id = uuidv4();

  db.prepare(`
    INSERT INTO users (id, email, full_name, password_hash, role)
    VALUES (?, ?, ?, ?, 'user')
  `).run(id, email.toLowerCase().trim(), (full_name || '').trim(), hash);

  const token = jwt.sign({ userId: id }, JWT_SECRET, { expiresIn: '30d' });
  const user  = parseUser(db.prepare('SELECT * FROM users WHERE id = ?').get(id));

  res.json({ token, user });
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim());
  if (!row) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const valid = await bcrypt.compare(password, row.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  if (row.active === 0) {
    return res.status(403).json({ error: 'This account has been disabled. Contact your admin.' });
  }

  const token = jwt.sign({ userId: row.id }, JWT_SECRET, { expiresIn: '30d' });
  res.json({ token, user: parseUser(row) });
});

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
router.get('/me', requireAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);
  if (!row) return res.status(404).json({ error: 'User not found.' });
  res.json(parseUser(row));
});

// ─── POST /api/auth/admin-login ───────────────────────────────────────────────
// Replaces the base44 serverless function "adminLogin"
router.post('/admin-login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const allUsers = db.prepare('SELECT * FROM users').all();
  const match = allUsers.find(
    (u) =>
      u.email.toLowerCase() === email.toLowerCase().trim() &&
      (u.role === 'admin' || u.role === 'super_admin')
  );

  if (!match) {
    return res.status(403).json({ error: 'No admin account found with this email.' });
  }
  if (match.active === 0) {
    return res.status(403).json({ error: 'This admin account is disabled.' });
  }
  if (match.admin_password && match.admin_password !== password) {
    return res.status(403).json({ error: 'Incorrect password.' });
  }

  // If only one admin exists, promote to super_admin (matches original base44 function logic)
  const adminCount = allUsers.filter(
    (u) => u.role === 'admin' || u.role === 'super_admin'
  ).length;

  const user = parseUser(match);
  const effectiveUser = adminCount === 1 ? { ...user, role: 'super_admin' } : user;

  res.json({ user: effectiveUser });
});

module.exports = router;
