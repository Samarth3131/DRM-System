require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const app = express();

// ─── Environment Variables ────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
const NODE_ENV = process.env.NODE_ENV || 'development';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ 
  origin: FRONTEND_URL, 
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Morgan logger - colorized in development
if (NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Request logging middleware ────────────────────────────────────────────────
app.use((req, res, next) => {
  if (NODE_ENV === 'development') {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  }
  next();
});

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/entities', require('./routes/entities'));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ 
    status: 'ok',
    environment: NODE_ENV,
    timestamp: new Date().toISOString()
  });
});

// Server info
app.get('/api/info', (_req, res) => {
  res.json({
    name: 'DRM Server',
    version: '1.0.0',
    environment: NODE_ENV,
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handling middleware
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err);
  res.status(500).json({ 
    error: 'Internal Server Error',
    message: NODE_ENV === 'development' ? err.message : undefined
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const startServer = () => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log('');
    console.log('╔════════════════════════════════════════════╗');
    console.log('║         🚀 DRM SERVER STARTED 🚀          ║');
    console.log('╠════════════════════════════════════════════╣');
    console.log(`║ Environment: ${NODE_ENV.padEnd(32)}║`);
    console.log(`║ Server:      http://localhost:${PORT}          ║`);
    console.log(`║ Frontend:    ${FRONTEND_URL.padEnd(27)}║`);
    console.log('╠════════════════════════════════════════════╣');
    console.log('║ Available Endpoints:                       ║');
    console.log('║ • GET  /api/health     - Health check      ║');
    console.log('║ • GET  /api/info       - Server info       ║');
    console.log('║ • POST /api/auth/register                  ║');
    console.log('║ • POST /api/auth/login                     ║');
    console.log('║ • GET  /api/entities/* - CRUD endpoints    ║');
    console.log('╚════════════════════════════════════════════╝');
    console.log('');
  });
};

// Wait for database initialization
setTimeout(startServer, 500);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  process.exit(0);
});

