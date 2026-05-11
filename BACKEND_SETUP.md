# Backend Development Setup Guide

## ✅ Backend Status: READY FOR DEVELOPMENT

Your Node.js + Express.js + SQLite backend is now configured and running in development mode!

---

## 🎯 What You Have

### Server Setup
- **Framework**: Express.js 4.18.2
- **Database**: SQLite (via sql.js - pure JavaScript, no compilation needed)
- **Authentication**: JWT + bcryptjs password hashing
- **Development Tools**: nodemon (auto-reload), Morgan (request logging)
- **Environment**: Development configuration with `.env` file

### Running Services
```
Backend:  http://localhost:3001  ✅
Frontend: http://localhost:5173  ✅
Database: ./server/drm.db        ✅
```

---

## 🚀 Quick Start Commands

```bash
# Navigate to server directory
cd server

# Install dependencies (already done)
npm install

# Start development server with auto-reload
npm run dev

# Start production server
npm start

# Lint code
npm run lint
```

---

## 📁 Project Structure

```
server/
├── index.js              # Main Express app with middleware
├── db.js                 # SQLite database initialization
├── package.json          # Dependencies & npm scripts
├── .env                  # Environment variables (local)
├── .env.example          # Template for environment setup
├── nodemon.json          # Auto-reload configuration
├── README.md             # Server documentation
│
├── routes/
│   ├── auth.js           # Authentication endpoints
│   │   ├── POST /api/auth/register
│   │   └── POST /api/auth/login
│   │
│   └── entities.js       # CRUD endpoints
│       ├── GET    /api/entities/:entity
│       ├── POST   /api/entities/:entity
│       ├── PUT    /api/entities/:entity/:id
│       └── DELETE /api/entities/:entity/:id
│
├── middleware/
│   └── auth.js           # JWT authentication middleware
│
└── drm.db               # SQLite database (auto-created)
```

---

## 🗄️ Database Tables

### users
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  password_hash TEXT NOT NULL,
  role TEXT DEFAULT 'user',
  companies JSON,
  departments JSON,
  locations JSON,
  active INTEGER DEFAULT 1
);
```

### kpis
```sql
CREATE TABLE kpis (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  weightage REAL,
  company TEXT,
  department TEXT
);
```

### locations
```sql
CREATE TABLE locations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT
);
```

### monthly_data
```sql
CREATE TABLE monthly_data (
  id TEXT PRIMARY KEY,
  kpi_id TEXT,
  company TEXT,
  department TEXT,
  location TEXT,
  month INTEGER,
  year INTEGER,
  target REAL,
  achieved REAL
);
```

---

## 🔌 API Endpoints

### Health Check
```bash
curl http://localhost:3001/api/health
# Returns: { status: 'ok', environment: 'development', ... }
```

### Server Info
```bash
curl http://localhost:3001/api/info
# Returns: { name: 'DRM Server', version: '1.0.0', ... }
```

### Register User
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "securepassword123",
    "full_name": "Test User"
  }'
# Returns: { token, user }
```

### Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "securepassword123"
  }'
# Returns: { token, user }
```

---

## ⚙️ Configuration Files

### .env (Development)
```env
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
DB_PATH=./drm.db
LOG_LEVEL=debug
```

### nodemon.json
Auto-reloads on changes to:
- `index.js`
- `routes/` directory
- `middleware/` directory
- `db.js`

Ignores:
- `node_modules/`
- Test files
- Database file

---

## 🛠️ Development Features

### Auto-Reload
When you edit any server files (`.js`), the server automatically restarts thanks to nodemon.

### Request Logging
All HTTP requests are logged with timestamps:
```
[2026-05-11T10:30:45.123Z] POST /api/auth/login
[2026-05-11T10:30:46.456Z] GET /api/entities/users
```

### Error Handling
- Comprehensive error handling middleware
- Graceful shutdown on SIGTERM/SIGINT
- Detailed error messages in development mode

### CORS Configuration
- Frontend URL: `http://localhost:5173`
- Allowed Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
- Credentials: Enabled

---

## 🔐 Security Notes

⚠️ **For Development Only:**
- JWT_SECRET is a placeholder - change in production!
- Passwords are hashed with bcrypt (10 rounds)
- CORS is restricted to frontend URL
- No rate limiting (add in production)

---

## 📊 Database Access

### Option 1: DB Browser for SQLite (GUI)
1. Download: https://sqlitebrowser.org/
2. Open `server/drm.db`
3. Browse/edit tables visually

### Option 2: SQLite CLI
```bash
sqlite3 server/drm.db
# Then use SQL commands
sqlite> SELECT * FROM users;
sqlite> .schema
```

### Option 3: VS Code Extension
Install "SQLite" extension to browse `drm.db` directly in VS Code

---

## 🧪 Testing the API

### Using cURL

**Register:**
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"pass123","full_name":"User"}'
```

**Login:**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"pass123"}'
```

### Using Postman
1. Import the API endpoints
2. Use JWT token from login in Authorization header
3. Test CRUD operations on entities

### Using Thunder Client (VS Code)
1. Install "Thunder Client" extension
2. Create requests for each endpoint
3. Save as collection for future use

---

## 🔄 Workflow

### Development Cycle
1. Edit server code (`.js` files)
2. Nodemon detects changes and restarts server
3. Check terminal for errors
4. Test API with browser, curl, or Postman
5. Repeat!

### Debugging
```bash
# Run with verbose logging
NODE_DEBUG=* npm run dev

# Stop server (Ctrl+C)
# Make changes
# Server auto-restarts
```

---

## 📦 Installing New Packages

```bash
cd server

# Add a new dependency
npm install package-name

# Or for development only
npm install --save-dev package-name

# Update packages
npm update

# Check for vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix
```

---

## 🚀 Next Steps

1. **Test the API**
   - Register a user
   - Login
   - Create/read/update/delete entities

2. **Add Features**
   - Create new routes in `routes/`
   - Add middleware if needed
   - Update database schema if required

3. **Connect Frontend**
   - Frontend already proxies `/api/*` to this server
   - Use `/api/auth/login`, `/api/auth/register`, etc.

4. **Database Operations**
   - Create new entities (tables)
   - Add data validations
   - Create indexes for performance

---

## ⚠️ Common Issues

### Port Already in Use
```bash
# Find process on port 3001
lsof -i :3001

# Kill the process
kill -9 <PID>

# Or use different port
PORT=3002 npm run dev
```

### Database Locked
- Close any SQLite browsers/tools
- Restart the server
- Check for multiple instances

### Changes Not Reloading
- Check `nodemon.json` configuration
- Verify file is in `watch` list
- Restart: `npm run dev`

---

## 📚 Resources

- **Express.js**: https://expressjs.com/
- **SQLite**: https://www.sqlite.org/
- **JWT**: https://jwt.io/
- **bcryptjs**: https://github.com/dcodeIO/bcrypt.js
- **Nodemon**: https://nodemon.io/

---

## ✨ Tips for Development

1. **Use VS Code REST Client**
   - Install "REST Client" extension
   - Create `.http` files for API testing

2. **Enable SQL.js Memory Debugging**
   - Monitor database size
   - Check query performance

3. **Keep `.env` Secure**
   - Don't commit `.env` to git
   - Always use `.env.example` template

4. **Test Authentication**
   - Verify JWT tokens in requests
   - Check token expiration

---

## 🎉 You're Ready!

Your backend is configured and running. Start building! 🚀

Need help? Check the main README.md in the project root.
