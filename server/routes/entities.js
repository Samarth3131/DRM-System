const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// ─── Entity config ────────────────────────────────────────────────────────────
// Maps base44 entity names (lowercase) → DB config

const ENTITIES = {
  user: {
    table:      'users',
    jsonFields: ['companies', 'departments', 'locations'],
    boolFields: ['active'],
    noCreate:   true,  // users are created via /auth/register
    noDelete:   true,  // users are not deleted via this endpoint
    hidden:     ['password_hash'], // strip from responses
  },
  location: {
    table:      'locations',
    jsonFields: [],
    boolFields: [],
  },
  kpi: {
    table:      'kpis',
    jsonFields: [],
    boolFields: [],
  },
  monthlydata: {
    table:      'monthly_data',
    jsonFields: [],
    boolFields: [],
  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const parseRow = (row, cfg) => {
  if (!row) return null;
  const out = { ...row };

  for (const f of (cfg.jsonFields || [])) {
    if (typeof out[f] === 'string') out[f] = JSON.parse(out[f] || '[]');
  }
  for (const f of (cfg.boolFields || [])) {
    out[f] = out[f] === 1;
  }
  for (const f of (cfg.hidden || [])) {
    delete out[f];
  }
  return out;
};

const serializeVal = (val, isJson, isBool) => {
  if (isJson) return JSON.stringify(val ?? []);
  if (isBool) return val ? 1 : 0;
  return val ?? null;
};

const safeCol = (col) => /^[a-z_]+$/.test(col) ? col : null;

// ─── GET /api/entities/:entity ────────────────────────────────────────────────
router.get('/:entity', requireAuth, (req, res) => {
  const cfg = ENTITIES[req.params.entity];
  if (!cfg) return res.status(404).json({ error: 'Unknown entity.' });

  const { sort, limit } = req.query;

  let order = '';
  if (sort) {
    const desc = sort.startsWith('-');
    const col  = safeCol(desc ? sort.slice(1) : sort);
    if (col) order = ` ORDER BY ${col} ${desc ? 'DESC' : 'ASC'}`;
  }

  const lim = limit && parseInt(limit) > 0 ? ` LIMIT ${parseInt(limit)}` : '';

  const rows = db.prepare(`SELECT * FROM ${cfg.table}${order}${lim}`).all();
  res.json(rows.map((r) => parseRow(r, cfg)));
});

// ─── POST /api/entities/:entity ───────────────────────────────────────────────
router.post('/:entity', requireAuth, (req, res) => {
  const cfg = ENTITIES[req.params.entity];
  if (!cfg)         return res.status(404).json({ error: 'Unknown entity.' });
  if (cfg.noCreate) return res.status(403).json({ error: 'Cannot create this entity here.' });

  const data = req.body || {};
  const id   = uuidv4();
  const now  = new Date().toISOString();

  const cols = ['id', 'created_date', 'updated_date'];
  const vals = [id, now, now];

  for (const [k, v] of Object.entries(data)) {
    if (['id', 'created_date', 'updated_date'].includes(k)) continue;
    cols.push(k);
    vals.push(serializeVal(v, cfg.jsonFields.includes(k), cfg.boolFields.includes(k)));
  }

  const placeholders = cols.map(() => '?').join(', ');
  db.prepare(`INSERT INTO ${cfg.table} (${cols.join(', ')}) VALUES (${placeholders})`).run(...vals);

  const row = db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(id);
  res.json(parseRow(row, cfg));
});

// ─── PUT /api/entities/:entity/:id ───────────────────────────────────────────
router.put('/:entity/:id', requireAuth, (req, res) => {
  const cfg = ENTITIES[req.params.entity];
  if (!cfg) return res.status(404).json({ error: 'Unknown entity.' });

  const data = req.body || {};
  const now  = new Date().toISOString();

  const sets = ['updated_date = ?'];
  const vals = [now];

  for (const [k, v] of Object.entries(data)) {
    if (['id', 'created_date', 'updated_date'].includes(k)) continue;
    if ((cfg.hidden || []).includes(k)) continue; // never allow overwriting sensitive cols
    sets.push(`${k} = ?`);
    vals.push(serializeVal(v, cfg.jsonFields.includes(k), cfg.boolFields.includes(k)));
  }

  vals.push(req.params.id);
  db.prepare(`UPDATE ${cfg.table} SET ${sets.join(', ')} WHERE id = ?`).run(...vals);

  const row = db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(req.params.id);
  res.json(parseRow(row, cfg));
});

// ─── DELETE /api/entities/:entity/:id ────────────────────────────────────────
router.delete('/:entity/:id', requireAuth, (req, res) => {
  const cfg = ENTITIES[req.params.entity];
  if (!cfg)         return res.status(404).json({ error: 'Unknown entity.' });
  if (cfg.noDelete) return res.status(403).json({ error: 'Cannot delete this entity.' });

  db.prepare(`DELETE FROM ${cfg.table} WHERE id = ?`).run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
