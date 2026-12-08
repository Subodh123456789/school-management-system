import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db, closeDb } from './db.mjs';

const app = express();
const port = Number(process.env.PORT || 3001);
const jwtSecret = process.env.JWT_SECRET || 'local-development-secret-change-before-deploy';
const allowedOrigins = new Set(['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173', 'null']);
app.use(cors({ origin(origin, callback) { if (!origin || allowedOrigins.has(origin)) return callback(null, true); return callback(new Error('Origin is not allowed by CORS')); } }));
app.use(express.json({ limit: '100kb' }));

const resources = {
  students: { columns: ['name', 'grade', 'guardian', 'phone'], required: ['name', 'grade'] },
  staff: { columns: ['name', 'role', 'email', 'phone'], required: ['name', 'role'] },
  classes: { columns: ['name', 'grade', 'teacher', 'room'], required: ['name', 'grade'] },
  attendance: { columns: ['student', 'date', 'status'], required: ['student', 'date'], choices: { status: ['Present', 'Absent'] } },
  fees: { columns: ['student', 'amount', 'due_date', 'status'], required: ['student', 'amount'], choices: { status: ['Pending', 'Paid'] } },
};

function authenticate(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ error: 'Please sign in to continue.' });
  try { req.user = jwt.verify(token, jwtSecret); next(); }
  catch { return res.status(401).json({ error: 'Your session expired. Please sign in again.' }); }
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.post('/api/auth/signup', (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== 'string' || name.trim().length < 2 || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email) || typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'Enter a name, valid email, and password with at least 8 characters.' });
  }
  if (db.prepare('SELECT COUNT(*) AS count FROM users').get().count > 0) return res.status(403).json({ error: 'The first administrator account has already been created. Please sign in.' });
  const normalizedEmail = email.trim().toLowerCase();
  try {
    const result = db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)').run(name.trim(), normalizedEmail, bcrypt.hashSync(password, 12), 'admin');
    const user = { id: Number(result.lastInsertRowid), name: name.trim(), email: normalizedEmail, role: 'admin' };
    return res.status(201).json({ user, token: jwt.sign(user, jwtSecret, { expiresIn: '12h' }) });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ error: 'An account with that email already exists.' });
    return res.status(500).json({ error: 'Could not create the administrator account.' });
  }
});
app.post('/api/auth/login', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const row = db.prepare('SELECT id, name, email, password_hash, role FROM users WHERE email = ?').get(email);
  if (!row || !bcrypt.compareSync(password, row.password_hash)) return res.status(401).json({ error: 'Email or password is incorrect.' });
  const user = { id: row.id, name: row.name, email: row.email, role: row.role };
  return res.json({ user, token: jwt.sign(user, jwtSecret, { expiresIn: '12h' }) });
});

app.get('/api/summary', authenticate, (_req, res) => {
  const summary = Object.fromEntries(Object.keys(resources).map((table) => [table, db.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get().count]));
  res.json(summary);
});
for (const [table, config] of Object.entries(resources)) {
  app.get(`/api/${table}`, authenticate, (_req, res) => {
    res.json(db.prepare(`SELECT id, ${config.columns.join(', ')}, created_at FROM ${table} ORDER BY id DESC`).all());
  });
  app.post(`/api/${table}`, authenticate, (req, res) => {
    const body = req.body || {};
    for (const field of config.required) {
      if (body[field] === undefined || body[field] === null || String(body[field]).trim() === '') return res.status(400).json({ error: `The ${field.replace('_', ' ')} field is required.` });
    }
    for (const [field, values] of Object.entries(config.choices || {})) {
      if (body[field] && !values.includes(body[field])) return res.status(400).json({ error: `Invalid ${field} value.` });
    }
    if (table === 'fees' && (!Number.isFinite(Number(body.amount)) || Number(body.amount) < 0)) return res.status(400).json({ error: 'Amount must be a non-negative number.' });
    const values = config.columns.map((column) => column === 'amount' ? Number(body[column]) : String(body[column] ?? '').trim());
    const placeholders = config.columns.map(() => '?').join(', ');
    const result = db.prepare(`INSERT INTO ${table} (${config.columns.join(', ')}) VALUES (${placeholders})`).run(...values);
    const record = db.prepare(`SELECT id, ${config.columns.join(', ')}, created_at FROM ${table} WHERE id = ?`).get(result.lastInsertRowid);
    res.status(201).json(record);
  });
  app.delete(`/api/${table}/:id`, authenticate, (req, res) => {
    const result = db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(Number(req.params.id));
    if (!result.changes) return res.status(404).json({ error: 'Record not found.' });
    res.status(204).end();
  });
}

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});
const server = app.listen(port, '0.0.0.0', () => console.log(`SchoolDesk API listening on http://localhost:${port}`));
function shutdown() { server.close(() => { closeDb(); process.exit(0); }); }
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
