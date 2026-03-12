import express from 'express';
import Database from 'better-sqlite3';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createServer as createViteServer } from 'vite';
import path from 'path';

const app = express();
app.use(express.json({ limit: '50mb' }));

const db = new Database('edusmart.db');
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-dev';

// Init DB
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    password TEXT,
    class TEXT
  );
  CREATE TABLE IF NOT EXISTS chats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    role TEXT,
    content TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    title TEXT,
    content TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Auth Routes
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, className } = req.body;
  try {
    const hash = bcrypt.hashSync(password, 10);
    const stmt = db.prepare('INSERT INTO users (name, email, password, class) VALUES (?, ?, ?, ?)');
    const info = stmt.run(name, email, hash, className);
    const token = jwt.sign({ id: info.lastInsertRowid, email }, JWT_SECRET);
    res.json({ token, user: { id: info.lastInsertRowid, name, email, class: className } });
  } catch (err) {
    res.status(400).json({ error: 'Email already exists' });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
  if (user && bcrypt.compareSync(password, user.password)) {
    const token = jwt.sign({ id: user.id, email }, JWT_SECRET);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, class: user.class } });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Middleware
const authenticate = (req: any, res: any, next: any) => {
  // Bypass authentication for the demo
  req.user = { id: 1, email: 'alex@gmail.com', name: 'Alex Learner', level: 'University / Self-Taught' };
  next();
};

app.get('/api/auth/me', authenticate, (req: any, res: any) => {
  const user = db.prepare('SELECT id, name, email, class FROM users WHERE id = ?').get(req.user.id);
  if (user) {
    res.json({ user });
  } else {
    res.status(404).json({ error: 'User not found' });
  }
});

// Chat History Routes
app.get('/api/chats', authenticate, (req: any, res: any) => {
  const chats = db.prepare('SELECT * FROM chats WHERE userId = ? ORDER BY timestamp ASC').all(req.user.id);
  res.json(chats);
});

app.post('/api/chats', authenticate, (req: any, res: any) => {
  const { role, content } = req.body;
  const stmt = db.prepare('INSERT INTO chats (userId, role, content) VALUES (?, ?, ?)');
  const info = stmt.run(req.user.id, role, content);
  res.json({ id: info.lastInsertRowid });
});

// Notes Routes
app.get('/api/notes', authenticate, (req: any, res: any) => {
  const notes = db.prepare('SELECT * FROM notes WHERE userId = ? ORDER BY timestamp DESC').all(req.user.id);
  res.json(notes);
});

app.post('/api/notes', authenticate, (req: any, res: any) => {
  const { title, content } = req.body;
  const stmt = db.prepare('INSERT INTO notes (userId, title, content) VALUES (?, ?, ?)');
  const info = stmt.run(req.user.id, title, content);
  res.json({ id: info.lastInsertRowid });
});

// Vite Integration
async function startServer() {
  // API routes FIRST
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(3000, '0.0.0.0', () => {
    console.log('Server running on port 3000');
  });
}

startServer();
