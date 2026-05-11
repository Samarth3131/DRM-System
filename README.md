# DRM System - Digital Resource Management

A full-stack application for managing digital resources with role-based access control, built with React, Express.js, and SQLite.

## Overview

The DRM (Digital Resource Management) System is a comprehensive web application designed to manage departmental resources, KPIs, locations, and monthly data entries with a sophisticated permission system.

### Tech Stack

**Frontend:**
- React 18 with React Router v6
- Vite for fast development and building
- Tailwind CSS for styling
- Radix UI components (50+ UI components)
- TanStack React Query for data fetching
- Sonner for notifications

**Backend:**
- Node.js with Express.js 4.18
- SQLite via sql.js (pure JavaScript, no native compilation)
- JWT authentication with jsonwebtoken
- bcryptjs for password hashing
- Morgan for HTTP request logging
- CORS enabled for frontend communication

**Development Tools:**
- Nodemon for auto-restart
- ESLint for code quality
- Vite HMR for hot module replacement

## Features

✅ User Authentication (Register/Login with JWT)
✅ Role-Based Access Control
✅ Dashboard with KPI management
✅ Monthly data entry tracking
✅ Trends analysis
✅ Admin panel for system management
✅ Location management
✅ User management
✅ Comprehensive logging and monitoring
✅ Responsive UI with Tailwind CSS

## Project Structure

```
drm-local/
├── server/
│   ├── index.js                 # Express server entry point
│   ├── db.js                    # SQLite database setup
│   ├── package.json
│   ├── .env                     # Environment variables
│   ├── middleware/
│   │   └── auth.js             # JWT authentication middleware
│   └── routes/
│       ├── auth.js             # Authentication routes
│       └── entities.js         # CRUD routes for entities
├── src/
│   ├── App.jsx                 # Main React component
│   ├── main.jsx               # React entry point
│   ├── index.css              # Tailwind CSS configuration
│   ├── components/
│   │   ├── ui/                # 50+ Radix UI components
│   │   ├── layout/            # Layout components
│   │   ├── dashboard/         # Dashboard components
│   │   └── shared/            # Shared components
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── MonthlyEntry.jsx
│   │   ├── Trends.jsx
│   │   └── admin/             # Admin pages
│   ├── lib/
│   │   ├── AuthContext.jsx    # Authentication context
│   │   └── query-client.js    # React Query setup
│   └── hooks/
│       └── use-mobile.js      # Custom hooks
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/drm-system.git
cd drm-system
```

2. Install dependencies:
```bash
npm install
cd server && npm install && cd ..
```

3. Set up environment variables:

**Root directory (.env)** - Frontend configuration
```
VITE_API_BASE_URL=http://localhost:3001
```

**Server directory (server/.env)** - Backend configuration
```
NODE_ENV=development
PORT=3001
JWT_SECRET=your_jwt_secret_key_here_change_in_production
DATABASE_URL=./drm.db
```

### Running the Application

**Option 1: Run both servers in separate terminals**

Terminal 1 - Backend:
```bash
cd server
npm start
```

Terminal 2 - Frontend:
```bash
npm run dev
```

**Option 2: Run both concurrently (if configured)**
```bash
npm run dev:all
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires token)

### Entities (CRUD)
- `GET /api/entities/:entity` - List all records
- `POST /api/entities/:entity` - Create new record
- `PUT /api/entities/:entity/:id` - Update record
- `DELETE /api/entities/:entity/:id` - Delete record

### Health Check
- `GET /api/health` - Server status

## Authentication

The application uses JWT (JSON Web Tokens) for authentication:

1. User registers or logs in
2. Server validates credentials and returns JWT token
3. Token is stored in localStorage
4. Token is sent with each API request in Authorization header: `Bearer <token>`
5. Backend validates token on protected routes

## Database

The application uses SQLite via sql.js for data persistence. The database includes:

- **users** - User accounts and authentication
- **kpis** - Key Performance Indicators
- **locations** - Department/Location data
- **monthly_data** - Monthly tracking records

Database file: `server/drm.db`

## Deployment

### Frontend Deployment (Vercel/Netlify)
```bash
npm run build
# Deploy the dist/ folder
```

### Backend Deployment
1. Set `NODE_ENV=production`
2. Update JWT_SECRET and DATABASE_URL in production environment
3. Deploy to hosting service (Heroku, Railway, Render, etc.)
4. Update frontend API_BASE_URL to production backend URL

## Development

### Available Scripts

**Frontend:**
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues

**Backend:**
- `cd server && npm start` - Start Express server
- `cd server && npm run dev` - Start with nodemon

## Troubleshooting

### "Better-sqlite3 compilation failed"
Solution: The backend uses sql.js (pure JavaScript) instead. No native compilation needed.

### "CORS errors"
Solution: CORS is configured in `server/index.js`. Ensure frontend URL is in allowed origins.

### "Token not working"
Solution: Verify JWT_SECRET matches between frontend requests and backend validation.

### "Database file not found"
Solution: Database is created automatically on first server start.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues and questions, please open an issue on GitHub or contact the development team.

## Changelog

### v1.0.0 (2026-05-11)
- Initial release with full authentication system
- Complete UI component library (Radix UI)
- Dashboard and data entry pages
- Admin panel for system management
- SQLite database with pure JavaScript implementation

---

**Built with ❤️ for the ChavanGroup DRM System**
