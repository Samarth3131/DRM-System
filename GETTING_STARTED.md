# ✅ Getting Started Checklist

## 🎯 Backend Development Ready Checklist

### ✅ Setup Complete
- [x] Express.js configured
- [x] SQLite database ready
- [x] Nodemon auto-reload enabled
- [x] Morgan logging configured
- [x] JWT authentication setup
- [x] CORS enabled
- [x] Environment variables configured
- [x] Error handling implemented
- [x] API documentation created

### ✅ Start Development
- [ ] Open Terminal 1
- [ ] `cd server && npm run dev`
- [ ] See: "✅ DRM server running at http://localhost:3001"

### ✅ Verify Backend
- [ ] Open browser
- [ ] Visit: `http://localhost:3001/api/health`
- [ ] See: `{"status":"ok"}`

### ✅ Start Frontend
- [ ] Open Terminal 2
- [ ] `npm run dev`
- [ ] See: "Local: http://localhost:5173"

### ✅ Visit Application
- [ ] Open browser
- [ ] Visit: `http://localhost:5173`
- [ ] See: DRM System login page

### ✅ Test Authentication
- [ ] Click "Register"
- [ ] Enter email: `test@example.com`
- [ ] Enter password: `password123`
- [ ] Click "Register"
- [ ] Login with credentials
- [ ] Verify access to dashboard

---

## 📝 First Time Setup

```bash
# 1. Navigate to project
cd e:\Users\Chavan\Desktop\drm-local

# 2. Install frontend dependencies (if not done)
npm install

# 3. Navigate to backend
cd server

# 4. Install backend dependencies (if not done)
npm install

# 5. Verify setup
npm run lint

# 6. Start backend
npm run dev

# In another terminal:

# 7. Go back to root
cd ..

# 8. Start frontend
npm run dev
```

---

## 🔍 Development Workflow

### Every Day
1. [ ] Open Terminal 1: `cd server && npm run dev`
2. [ ] Open Terminal 2: `npm run dev`
3. [ ] Access `http://localhost:5173`
4. [ ] Make code changes
5. [ ] Files auto-reload
6. [ ] Test changes in browser

### Code Changes
1. [ ] Edit file in `server/` or `src/`
2. [ ] Save file (Ctrl+S)
3. [ ] Nodemon restarts backend automatically
4. [ ] Vite reloads frontend automatically
5. [ ] Check browser/terminal for errors

### Testing Changes
1. [ ] Use REST Client extension (`.http` files)
2. [ ] Or use cURL commands
3. [ ] Or test in browser
4. [ ] Or use Postman

---

## 🧪 Testing Checklist

### API Testing
- [ ] Health check: `curl http://localhost:3001/api/health`
- [ ] Register user: Test POST /api/auth/register
- [ ] Login user: Test POST /api/auth/login
- [ ] Get users: Test GET /api/entities/user
- [ ] Create KPI: Test POST /api/entities/kpi

### Frontend Testing
- [ ] Login page loads
- [ ] Register works
- [ ] Login works
- [ ] Dashboard visible
- [ ] Navigation works

### Database Testing
- [ ] Open SQLite database
- [ ] Verify tables exist
- [ ] Verify data stored correctly
- [ ] Check user records

---

## 📚 Documentation to Read

- [ ] Read: DEVELOPMENT_READY.md (full guide)
- [ ] Read: BACKEND_SETUP.md (backend details)
- [ ] Read: QUICK_REFERENCE.md (quick commands)
- [ ] Read: server/README.md (server docs)

---

## 🔐 Configuration Checklist

### Development (.env)
- [x] NODE_ENV=development
- [x] PORT=3001
- [x] FRONTEND_URL=http://localhost:5173
- [x] JWT_SECRET set (temporary)
- [x] DB_PATH=./drm.db
- [x] LOG_LEVEL=debug

### Before Production
- [ ] Change JWT_SECRET
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS
- [ ] Update FRONTEND_URL
- [ ] Add rate limiting
- [ ] Setup database backups

---

## 🚀 Common Commands

```bash
# Backend Development
cd server && npm run dev

# Backend Production
cd server && npm start

# Frontend Development
npm run dev

# Lint Code
cd server && npm run lint

# Install Package
npm install package-name

# Add Dev Package
npm install --save-dev package-name

# Database Access
cd server && sqlite3 drm.db

# Check Health
curl http://localhost:3001/api/health

# Stop Server
Ctrl+C (in terminal)
```

---

## 📱 API Quick Test

### 1. Register
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"pass123","full_name":"Test User"}'
```

### 2. Copy Token from Response
```json
{
  "token": "eyJhbGciOi...",
  "user": { ... }
}
```

### 3. Test Protected Endpoint
```bash
curl -H "Authorization: Bearer TOKEN_HERE" \
  http://localhost:3001/api/entities/user
```

---

## 🛠️ IDE Setup

### VS Code Extensions
- [ ] Install: REST Client (for `.http` files)
- [ ] Install: SQLite (for database viewing)
- [ ] Install: Thunder Client (alternative API testing)
- [ ] Install: ESLint (code quality)

### Recommended Settings
```json
{
  "editor.autoSave": "onFocusChange",
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode"
}
```

---

## 📊 File Locations

| Item | Location |
|------|----------|
| Backend code | `server/` |
| Frontend code | `src/` |
| Database | `server/drm.db` |
| API tests | `server/API_TESTS.http` |
| Config | `server/.env` |
| Docs | Root directory (`.md` files) |

---

## 🐛 If Something Breaks

### Backend Won't Start
1. [ ] Check port 3001 is free: `lsof -i :3001`
2. [ ] Kill process: `kill -9 <PID>`
3. [ ] Restart: `npm run dev`

### Changes Not Appearing
1. [ ] Save file: Ctrl+S
2. [ ] Check terminal for errors
3. [ ] Restart server: Ctrl+C then `npm run dev`
4. [ ] Clear browser cache: Ctrl+Shift+Delete

### Database Error
1. [ ] Close SQLite viewers
2. [ ] Restart server
3. [ ] Check file permissions
4. [ ] Restore backup if available

### API Not Responding
1. [ ] Check backend running: `curl http://localhost:3001/api/health`
2. [ ] Check CORS settings in `.env`
3. [ ] Check JWT token format
4. [ ] Check request headers

---

## 💡 Development Tips

1. **Use REST Client** - Save `.http` files for API testing
2. **Keep Terminal Visible** - Monitor logs for errors
3. **Check Console** - Browser console shows React errors
4. **Use Debugger** - Add `debugger;` in code
5. **Read Logs** - Backend logs show request details
6. **Version Control** - Commit often
7. **Document Changes** - Keep notes on modifications

---

## 📈 Productivity

### Setup Time Estimate
- Initial setup: 5 minutes
- First test: 2 minutes
- Total: ~7 minutes

### Development Speed
- File changes auto-reload: Saves time
- Nodemon restart: ~500ms
- Browser refresh: Automatic
- No manual restarts needed

---

## 🎯 Success Criteria

### ✅ You're Ready When
1. [ ] Backend starts without errors
2. [ ] Frontend loads on port 5173
3. [ ] API responds on port 3001
4. [ ] Health check returns `{"status":"ok"}`
5. [ ] Can register a user
6. [ ] Can login successfully
7. [ ] Auto-reload works
8. [ ] No console errors

---

## 🚀 Next Tasks

### Today
1. [ ] Follow setup checklist
2. [ ] Test all endpoints
3. [ ] Verify auto-reload works
4. [ ] Register test user

### This Week
1. [ ] Review API documentation
2. [ ] Create custom endpoints
3. [ ] Test database operations
4. [ ] Add new features

### This Month
1. [ ] Build full application
2. [ ] Add authentication
3. [ ] Implement all entities
4. [ ] Prepare for deployment

---

## 🎉 Final Checklist

- [x] Backend configured ✅
- [x] Frontend ready ✅
- [x] Database setup ✅
- [x] Auto-reload enabled ✅
- [x] Logging configured ✅
- [x] Documentation complete ✅
- [x] API documented ✅
- [ ] You ready? ⬅️ **CHECK THIS!**

---

## 📞 Need Help?

1. Check QUICK_REFERENCE.md for commands
2. Read DEVELOPMENT_READY.md for details
3. Check server/README.md for server info
4. Look at API_TESTS.http for examples
5. Check logs in terminal for errors

---

**You are all set! 🎉**

Start with:
```bash
cd server && npm run dev
```

Then in another terminal:
```bash
npm run dev
```

Then visit: `http://localhost:5173`

**Happy Coding! 💻**
