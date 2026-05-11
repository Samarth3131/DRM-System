# DRM Server - Backend API

Express.js REST API server for the DRM (Digital Resource Management) System using SQLite.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ ([download](https://nodejs.org))
- npm 8+

### Installation

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Start development server
npm run dev
```

The server will start on `http://localhost:3001`

## 📦 What's Included

- **Express.js** - Web framework
- **SQLite** - Lightweight database (via sql.js - pure JavaScript)
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
- **Morgan** - HTTP request logging
- **Nodemon** - Auto-reload on file changes
- **dotenv** - Environment variable management

## 🛠️ Development

### Start Development Server
```bash
npm run dev
```
Auto-reloads on file changes with nodemon.

### Start Production Server
```bash
npm start
```

### Available Scripts
- `npm run dev` - Start with nodemon (development)
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## 📝 Environment Variables

Create a `.env` file based on `.env.example`:

```env
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your-secret-key
DB_PATH=./drm.db
LOG_LEVEL=debug
```

## 🔌 API Endpoints

### Health & Info
- `GET /api/health` - Server health check
- `GET /api/info` - Server information

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Entities (CRUD)
- `GET /api/entities/:entity` - List entities
- `POST /api/entities/:entity` - Create entity
- `PUT /api/entities/:entity/:id` - Update entity
- `DELETE /api/entities/:entity/:id` - Delete entity

## 📁 Project Structure

```
server/
├── index.js              # Main server file
├── db.js                 # Database setup & wrapper
├── package.json          # Dependencies & scripts
├── .env                  # Environment variables (local)
├── .env.example          # Environment template
├── nodemon.json          # Nodemon configuration
├── routes/
│   ├── auth.js           # Authentication endpoints
│   └── entities.js       # CRUD endpoints
└── middleware/
    └── auth.js           # Authentication middleware
```

## 🗄️ Database

SQLite database is stored in `drm.db` (created automatically).

### Tables
- **users** - User accounts with roles
- **kpis** - Key Performance Indicators
- **locations** - Location entities
- **monthly_data** - Monthly KPI data

## 🔐 Authentication

- Uses JWT tokens (30-day expiration)
- Passwords are hashed with bcrypt (10 rounds)
- Tokens stored in browser localStorage

## 🐛 Debugging

Enable debug logging by setting:
```env
LOG_LEVEL=debug
NODE_ENV=development
```

## 📦 Database Access

SQLite database (`drm.db`) can be inspected using:
- [DB Browser for SQLite](https://sqlitebrowser.org/) (GUI)
- SQLite command-line tool
- Any SQLite viewer

## ⚙️ Performance Tips

1. Use nodemon for development only
2. Keep database queries efficient
3. Use connection pooling for production
4. Enable query caching where appropriate

## 📚 API Response Format

Success (200):
```json
{
  "status": "ok",
  "data": { ... }
}
```

Error (400+):
```json
{
  "error": "Error message",
  "message": "Detailed error (development only)"
}
```

## 🚀 Deployment

For production:
1. Set `NODE_ENV=production`
2. Use a process manager (PM2, systemd, etc.)
3. Set proper `JWT_SECRET`
4. Use HTTPS
5. Configure CORS for production domain

## 📖 More Resources

- [Express.js Docs](https://expressjs.com/)
- [SQL.js Docs](https://sql.js.org/)
- [JWT Intro](https://jwt.io/)
- [CORS Guide](https://enable-cors.org/)

## 🤝 Support

For issues or questions, check the main [README.md](../README.md)

---

**Happy coding!** 🎉
