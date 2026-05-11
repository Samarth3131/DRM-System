# 📋 Backend Quick Reference Guide

## 🚀 Start Here

```bash
# 1. Go to server directory
cd server

# 2. Run with auto-reload
npm run dev

# 3. Test backend
curl http://localhost:3001/api/health
```

---

## ⚡ Common Commands

```bash
# Start development
npm run dev

# Start production
npm start

# Install packages
npm install package-name

# Check code style
npm run lint

# View dependencies
npm list

# Update packages
npm update
```

---

## 🔌 API Quick Reference

### Register User
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "full_name": "User Name"
  }'
```

### Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Get All Entities
```bash
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3001/api/entities/user

curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3001/api/entities/kpi

curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3001/api/entities/location
```

---

## 📁 File Locations

| File | Purpose |
|------|---------|
| `server/index.js` | Main Express app |
| `server/db.js` | Database setup |
| `server/routes/auth.js` | Auth endpoints |
| `server/routes/entities.js` | CRUD endpoints |
| `server/.env` | Configuration |
| `server/drm.db` | SQLite database |

---

## 🛠️ Add New Endpoint

### 1. Create Route (routes/example.js)
```javascript
const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.json({ message: 'Hello' });
});

module.exports = router;
```

### 2. Register in index.js
```javascript
app.use('/api/example', require('./routes/example'));
```

### 3. Test
```bash
curl http://localhost:3001/api/example
```

---

## 🗄️ Add New Table

### 1. Edit db.js
```javascript
db.exec(`
  CREATE TABLE IF NOT EXISTS new_table (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    created_date TEXT DEFAULT (datetime('now'))
  );
`);
```

### 2. Restart server
```bash
npm run dev
```

---

## 🔐 Environment Variables

```env
# Set in server/.env
NODE_ENV=development
PORT=3001
JWT_SECRET=your-secret
FRONTEND_URL=http://localhost:5173
```

---

## 🧪 Testing Tools

### Option 1: cURL
```bash
curl http://localhost:3001/api/health
```

### Option 2: VS Code REST Client
- Install extension
- Create `.http` file
- Use `###` to separate requests

### Option 3: Postman
- Import endpoints
- Set Authorization header

### Option 4: Thunder Client (VS Code)
- Install extension
- Create collection
- Test endpoints

---

## 📊 Database Access

### View SQLite Database
```bash
cd server
sqlite3 drm.db
```

### SQLite Commands
```sql
-- List all tables
.tables

-- Show schema
.schema

-- Query users
SELECT * FROM users;

-- Exit
.exit
```

---

## 🐛 Fix Common Issues

### Port in Use
```bash
# Kill process on port 3001
lsof -i :3001
kill -9 <PID>
```

### Database Error
- Close SQLite viewers
- Restart server
- Check file permissions

### Auto-reload Not Working
- Check nodemon.json config
- Verify file in watch list
- Restart: Ctrl+C then npm run dev

---

## 📈 Performance Tips

1. Use indexes on frequently queried columns
2. Limit query results with pagination
3. Cache responses when possible
4. Use prepared statements
5. Monitor database size

---

## 🔒 Security Checklist

- [ ] Change JWT_SECRET
- [ ] Enable HTTPS in production
- [ ] Validate all inputs
- [ ] Use parameterized queries
- [ ] Rate limit endpoints
- [ ] Hide error details in production
- [ ] Use HTTPS for frontend communication

---

## 📞 Quick Help

**Server Status**
```bash
curl http://localhost:3001/api/health
```

**Check Logs**
```
Watch terminal running npm run dev
```

**View Database**
```bash
cd server && sqlite3 drm.db
```

**Restart Server**
```
Ctrl+C then npm run dev
```

---

## 🎯 Development Workflow

```
1. Edit code
   ↓
2. Save file
   ↓
3. Nodemon auto-restarts server
   ↓
4. Test with API client
   ↓
5. Check terminal logs
   ↓
6. Repeat
```

---

## 📚 Documentation Files

- `DEVELOPMENT_READY.md` - Full setup guide
- `BACKEND_SETUP.md` - Detailed backend info
- `server/README.md` - Server documentation
- `server/API_TESTS.http` - API test cases

---

*Save this page for quick reference!* 📌
