const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'drm.db');

let db;
let SQL;

// Initialize database
async function initializeDatabase() {
  SQL = await initSqlJs();
  
  // Load existing database or create new one
  let data;
  if (fs.existsSync(DB_PATH)) {
    data = fs.readFileSync(DB_PATH);
  }
  
  db = new SQL.Database(data);
  
  // Create tables if they don't exist
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id          TEXT PRIMARY KEY,
      email       TEXT UNIQUE NOT NULL,
      full_name   TEXT DEFAULT '',
      password_hash TEXT NOT NULL,
      role        TEXT DEFAULT 'user',
      admin_password TEXT DEFAULT '',
      companies   TEXT DEFAULT '[]',
      departments TEXT DEFAULT '[]',
      locations   TEXT DEFAULT '[]',
      active      INTEGER DEFAULT 1,
      created_date TEXT DEFAULT (datetime('now')),
      updated_date TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS kpis (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      weightage   REAL DEFAULT 0,
      company     TEXT,
      department  TEXT,
      sort_order  REAL DEFAULT 0,
      created_date TEXT DEFAULT (datetime('now')),
      updated_date TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS locations (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      company     TEXT,
      created_date TEXT DEFAULT (datetime('now')),
      updated_date TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS monthly_data (
      id          TEXT PRIMARY KEY,
      kpi_id      TEXT,
      company     TEXT,
      department  TEXT,
      location    TEXT,
      month       INTEGER,
      year        INTEGER,
      target      REAL,
      achieved    REAL,
      created_date TEXT DEFAULT (datetime('now')),
      updated_date TEXT DEFAULT (datetime('now'))
    );
  `);
  
  saveDatabase();
}

// Save database to disk
function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

// Wrapper class for prepared statements
class PreparedStatement {
  constructor(sql) {
    this.sql = sql;
  }

  run(...params) {
    db.run(this.sql, params);
    saveDatabase();
    return { changes: db.getRowsModified() };
  }

  get(...params) {
    const stmt = db.prepare(this.sql);
    stmt.bind(params);
    let row = null;
    if (stmt.step()) {
      row = stmt.getAsObject();
    }
    stmt.free();
    return row;
  }

  all(...params) {
    const stmt = db.prepare(this.sql);
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    stmt.free();
    return rows;
  }
}

// Create a wrapper object that mimics better-sqlite3 API
const dbWrapper = {
  prepare: (sql) => new PreparedStatement(sql),
  exec: (sql) => {
    db.run(sql);
    saveDatabase();
  },
  run: (sql, params) => {
    db.run(sql, params);
    saveDatabase();
    return { changes: db.getRowsModified() };
  },
  _db: () => db,
};

// Initialize on module load
initializeDatabase().catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});

module.exports = dbWrapper;


