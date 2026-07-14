/*
 * PhD Planner Sync Server
 * -----------------------
 * A minimal, dependency-light sync backend for the PhD Daily Planner.
 *
 * Endpoints:
 *   GET  /api/state   -> { updatedAt, data }   (404 if no data yet)
 *   PUT  /api/state   -> { updatedAt }          (body: { data })
 *
 * Auth: every request must carry header `X-Planner-Key: <sha256(passphrase+salt)>`.
 * Data is stored per-key in DATA_DIR/<key>.json (key is a 64-char hex sha256).
 *
 * Env:
 *   PORT           (default 3000)
 *   DATA_DIR       (default ./data)
 *   ALLOWED_ORIGIN (CORS allow-origin; default *)
 *   REQUIRED_KEY   (optional: if set, only this exact key is accepted -> 403 otherwise)
 */
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json({ limit: '8mb' }));

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const REQUIRED_KEY = process.env.REQUIRED_KEY || '';
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';
const PORT = process.env.PORT || 3000;

fs.mkdirSync(DATA_DIR, { recursive: true });

function cors(req, res, next) {
  res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Planner-Key');
  res.setHeader('Access-Control-Max-Age', '86400');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
}
app.use(cors);

function getKey(req) {
  return (req.header('X-Planner-Key') || '').trim();
}

// Only accept well-formed 64-char hex keys (sha256). Rejects anything else.
function fileFor(key) {
  if (!/^[a-f0-9]{64}$/.test(key)) return null;
  return path.join(DATA_DIR, key + '.json');
}

app.get('/', (req, res) => {
  res.json({ name: 'phd-planner-sync', ok: true });
});

app.get('/api/state', (req, res) => {
  const key = getKey(req);
  if (REQUIRED_KEY && key !== REQUIRED_KEY) return res.sendStatus(403);
  const f = fileFor(key);
  if (!f) return res.sendStatus(400);
  if (!fs.existsSync(f)) return res.sendStatus(404);
  res.sendFile(f);
});

app.put('/api/state', (req, res) => {
  const key = getKey(req);
  if (REQUIRED_KEY && key !== REQUIRED_KEY) return res.sendStatus(403);
  const f = fileFor(key);
  if (!f) return res.sendStatus(400);
  const data = req.body && req.body.data;
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return res.sendStatus(400);
  }
  const record = { updatedAt: Date.now(), data };
  try {
    fs.writeFileSync(f, JSON.stringify(record));
  } catch (e) {
    console.error('Write failed:', e);
    return res.sendStatus(500);
  }
  res.json({ updatedAt: record.updatedAt });
});

app.listen(PORT, () => {
  console.log(`phd-planner-sync listening on :${PORT}`);
  if (REQUIRED_KEY) console.log('REQUIRED_KEY lock enabled.');
});
