const jwt = require('jsonwebtoken');

// In production, set this as an env variable: JWT_SECRET=your-strong-secret
const JWT_SECRET = process.env.JWT_SECRET || 'drm-local-dev-secret-change-before-deploying';

const requireAuth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided', status: 401 });
  }
  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token', status: 401 });
  }
};

module.exports = { requireAuth, JWT_SECRET };
