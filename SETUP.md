# Running DRM System Locally (No Base44)

## What changed
- `@base44/sdk` and `@base44/vite-plugin` removed
- New local **Express + SQLite** backend in `server/`
- Auth is now **email + password** (JWT stored in browser)
- All API calls go to `localhost:3001` via Vite proxy

---

## Prerequisites

- **Node.js 18+** — download from https://nodejs.org (LTS version)
- That's it. SQLite is bundled, no database install needed.

---

## Setup (do this once)

### Step 1 — Copy the replacement files into your project

Copy these files into your existing project, overwriting where they already exist:

```
YOUR PROJECT ROOT:
├── package.json              ← replace
├── vite.config.js            ← replace
├── server/                   ← new folder (copy entire folder)
│   ├── package.json
│   ├── index.js
│   ├── db.js
│   ├── middleware/
│   │   └── auth.js
│   └── routes/
│       ├── auth.js
│       └── entities.js
└── src/
    ├── App.jsx               ← replace
    ├── api/
    │   └── base44Client.js   ← replace
    ├── lib/
    │   ├── AuthContext.jsx   ← replace
    │   └── app-params.js     ← replace
    └── pages/
        └── Login.jsx         ← new file
```

### Step 2 — Install frontend dependencies

In your **project root**:

```bash
npm install
```

### Step 3 — Install backend dependencies

```bash
cd server
npm install
cd ..
```

---

## Running the app

You need **two terminal windows** open at the same time.

### Terminal 1 — Start the backend server

```bash
cd server
node index.js
```

You should see:
```
✅  DRM server running at http://localhost:3001
```

### Terminal 2 — Start the frontend

```bash
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## First-time use

1. **Register** the first account — this becomes a regular `user` role.
2. To make that account an **admin**:
   - Open `server/drm.db` with any SQLite viewer (e.g. DB Browser for SQLite — free)
   - Or run this one-time command in Terminal 1:
     ```bash
     node -e "
       const db = require('better-sqlite3')('drm.db');
       const users = db.prepare('SELECT id, email FROM users').all();
       console.log(users);
     "
     ```
   - Then update the role:
     ```bash
     node -e "
       const db = require('better-sqlite3')('drm.db');
       db.prepare(\"UPDATE users SET role='super_admin', admin_password='yourpassword' WHERE email='you@example.com'\").run();
       console.log('Done');
     "
     ```
   - Replace `you@example.com` and `yourpassword` with your values.
3. After that, use the **Admin** button in the app header to log into the admin panel.
4. From Admin → User Management, you can assign roles to other users.

---

## Data

All data is stored in `server/drm.db` — a single file on your computer.
Back it up by just copying that file.

---

## Stopping the app

Press `Ctrl+C` in both terminal windows.
