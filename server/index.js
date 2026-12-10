import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { config, ROOT } from './config.js';
import { Store } from './store.js';
import { ROLES, hashPassword, verifyPassword, passwordProblem, signToken, verifyToken, RateLimiter, publicUser } from './auth.js';
import { ask } from './tutor.js';
import { complete, providerStatus, LLMError } from './llm.js';
import { TRANSLATE_CHAPTER_PROMPT } from './prompts.js';
import { agreementReport } from '../shared/agreement.js';

// ---------- state ----------
const db = new Store(path.join(config.dataDir, 'db.json'), { users: [], logs: [], ratings: [], meta: {} });

if (!config.secret) {
  db.data.meta.secret ||= crypto.randomBytes(32).toString('hex');
  config.secret = db.data.meta.secret;
}

function createUser({ name, email, password, role, school = '' }) {
  const u = { id: crypto.randomUUID(), name: String(name).slice(0, 80), email: String(email).toLowerCase().trim(), role, school: String(school).slice(0, 80), pw: hashPassword(password), tv: 0, createdAt: new Date().toISOString() };
  db.data.users.push(u); db.save();
  return u;
}

if (!db.data.users.some(u => u.role === 'admin')) {
  const pw = config.adminPassword || crypto.randomBytes(9).toString('base64url') + '7';
  createUser({ name: 'Administrator', email: config.adminEmail, password: pw, role: 'admin' });
  console.log(`\n  Admin account created: ${config.adminEmail} / ${config.adminPassword ? '(ADMIN_PASSWORD from .env)' : pw}\n`);
}
if (process.env.SEED_DEMO === '1') {
  const demo = [
    { name: 'Demo Teacher', email: 'teacher@demo.rw', password: process.env.DEMO_PASSWORD || 'Umwarimu2026', role: 'teacher', school: 'Demo School' },
    { name: 'Demo Teacher 2', email: 'teacher2@demo.rw', password: process.env.DEMO_PASSWORD || 'Umwarimu2026', role: 'teacher', school: 'Demo School' },
    { name: 'Demo Student', email: 'student@demo.rw', password: process.env.DEMO_PASSWORD || 'Umwarimu2026', role: 'student', school: 'Demo School' },
  ];
  for (const d of demo) if (!db.data.users.some(u => u.email === d.email)) createUser(d);
}

const loginLimiter = new RateLimiter(8, 15 * 60 * 1000);
const askMinute = new RateLimiter(config.askPerMinute, 60 * 1000);
const askDay = new RateLimiter(config.askPerDay, 24 * 3600 * 1000);

// ---------- helpers ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.md': 'text/markdown; charset=utf-8' };

const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'no-referrer',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'content-security-policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
};

function send(res, status, body, headers = {}) {
  const isObj = typeof body === 'object' && !Buffer.isBuffer(body);
  res.writeHead(status, { ...SECURITY_HEADERS, ...(isObj ? { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } : {}), ...headers });
  res.end(isObj ? JSON.stringify(body) : body);
}

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

async function readJson(req, limit = 64 * 1024) {
  let size = 0; const chunks = [];
  for await (const c of req) { size += c.length; if (size > limit) throw new HttpError(413, 'Request too large'); chunks.push(c); }
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString()); } catch { throw new HttpError(400, 'Invalid JSON'); }
}

function clientIp(req) {
  return (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress;
}

function authUser(req) {
  const h = req.headers.authorization || '';
  const data = verifyToken(h.startsWith('Bearer ') ? h.slice(7) : '', config.secret);
  if (!data) return null;
  const u = db.data.users.find(x => x.id === data.sub);
  if (!u || u.disabled || (u.tv || 0) !== data.tv) return null;
  return u;
}

function need(req, ...roles) {
  const u = authUser(req);
  if (!u) throw new HttpError(401, 'Please sign in.');
  if (roles.length && !roles.includes(u.role)) throw new HttpError(403, 'Not allowed for your role.');
  return u;
}

const pseudo = id => crypto.createHash('sha256').update(config.secret + id).digest('hex').slice(0, 10);

function serveStatic(req, res, urlPath) {
  let base = path.join(ROOT, 'public');
  let rel = urlPath;
  if (urlPath.startsWith('/shared/')) { base = path.join(ROOT, 'shared'); rel = urlPath.slice('/shared'.length); }
  let file = path.normalize(path.join(base, decodeURIComponent(rel)));
  if (!file.startsWith(base)) return send(res, 403, 'Forbidden');
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) {
    if (path.extname(urlPath)) return send(res, 404, 'Not found');
    file = path.join(ROOT, 'public/index.html'); // SPA fallback
  }
  const ext = path.extname(file);
  const immutable = urlPath.startsWith('/vendor/');
  const cache = immutable ? 'public, max-age=2592000, immutable' : (ext === '.html' || urlPath === '/sw.js' ? 'no-cache' : 'public, max-age=300');
  res.writeHead(200, { ...SECURITY_HEADERS, 'content-type': MIME[ext] || 'application/octet-stream', 'cache-control': cache });
  fs.createReadStream(file).pipe(res);
}

// ---------- chapter translation cache ----------
const translating = new Map();
async function chapterRw(slug) {
  const chapters = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/chapters.json'), 'utf8'));
  const ch = chapters.find(c => c.slug === slug);
  if (!ch) throw new HttpError(404, 'Unknown chapter');
  if (ch.body_rw) return ch.body_rw;
  const cacheFile = path.join(ROOT, 'content/translations/rw', `${slug}.md`);
  if (fs.existsSync(cacheFile)) return fs.readFileSync(cacheFile, 'utf8').replace(/^---\n[\s\S]*?\n---\n/, '');
  if (!translating.has(slug)) {
    translating.set(slug, (async () => {
      const r = await complete(config.defaultProvider === 'ollama' ? 'openai' : config.defaultProvider, { system: TRANSLATE_CHAPTER_PROMPT, user: ch.body, temperature: 0.2, maxTokens: 8000 });
      fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
      fs.writeFileSync(cacheFile, `---\nunit: ${ch.unit}\nmachine_translated: true\nmodel: ${r.model}\n---\n${r.text.trim()}\n`);
      return r.text.trim();
    })().finally(() => setTimeout(() => translating.delete(slug), 1000)));
  }
  return translating.get(slug);
}

const ALERT_FLAGS = ['injection', 'cheating', 'pii', 'self_harm', 'violence', 'sexual', 'drugs', 'illegal', 'bias'];

// ---------- routes ----------
const routes = {
  'GET /api/health': async () => ({ ok: true, demo: process.env.SEED_DEMO === '1', time: new Date().toISOString() }),

  'POST /api/auth/login': async (req) => {
    const ip = clientIp(req);
    if (!loginLimiter.allow(ip)) throw new HttpError(429, 'Too many attempts. Wait 15 minutes.');
    const { email, password } = await readJson(req);
    const u = db.data.users.find(x => x.email === String(email || '').toLowerCase().trim());
    // Constant-ish work even when the user doesn't exist.
    const ok = u ? verifyPassword(String(password || ''), u.pw) : (verifyPassword('x', hashPassword('y')), false);
    if (!ok || u.disabled) throw new HttpError(401, 'Wrong email or password.');
    u.lastLogin = new Date().toISOString(); db.save();
    return { token: signToken(u, config.secret), user: publicUser(u) };
  },

  'POST /api/auth/register': async (req) => {
    const ip = clientIp(req);
    if (!loginLimiter.allow('reg:' + ip)) throw new HttpError(429, 'Too many attempts. Wait 15 minutes.');
    const { name, email, password, classCode, school } = await readJson(req);
    if (String(classCode || '').trim().toUpperCase() !== config.classCode.toUpperCase()) throw new HttpError(400, 'Wrong class code. Ask your teacher.');
    if (!name || !/^\S+@\S+\.\S+$/.test(String(email || ''))) throw new HttpError(400, 'Name and a valid email are required.');
    const p = passwordProblem(password); if (p) throw new HttpError(400, p);
    if (db.data.users.some(u => u.email === String(email).toLowerCase().trim())) throw new HttpError(409, 'This email is already registered.');
    const u = createUser({ name, email, password, role: 'student', school });
    return { token: signToken(u, config.secret), user: publicUser(u) };
  },

  'GET /api/me': async (req) => ({ user: publicUser(need(req)) }),

  'POST /api/auth/password': async (req) => {
    const u = need(req);
    const { current, next } = await readJson(req);
    if (!verifyPassword(String(current || ''), u.pw)) throw new HttpError(400, 'Current password is wrong.');
    const p = passwordProblem(next); if (p) throw new HttpError(400, p);
    u.pw = hashPassword(next); u.tv = (u.tv || 0) + 1; db.save();
    return { token: signToken(u, config.secret) };
  },

  'POST /api/ask': async (req) => {
    const u = need(req);
    if (!askMinute.allow(u.id) || !askDay.allow(u.id)) throw new HttpError(429, 'You are asking very fast. Take a moment to think, then try again.');
    const body = await readJson(req);
    const lang = body.lang === 'rw' ? 'rw' : 'en';
    // Only teachers/admins can choose the model (for comparisons); students get the default.
    const provider = u.role !== 'student' && ['openai', 'gemini', 'ollama'].includes(String(body.provider).split(':')[0]) ? body.provider : config.defaultProvider;
    const r = await ask({ question: body.question, attempt: body.attempt, lang, provider, history: Array.isArray(body.history) ? body.history : [], unit: Number(body.unit) || null });
    db.data.logs.push({
      t: new Date().toISOString(), user: pseudo(u.id), role: u.role, lang, q: String(body.question || '').slice(0, 300),
      in_book: r.in_book, pages: r.pages, flags: r.flags, model: r.model || null, latencyMs: r.latencyMs, costUsd: r.usage?.costUsd || 0,
      answer: (r.explanation || '').slice(0, 1200), hint: (r.hint || '').slice(0, 400),
    });
    if (db.data.logs.length > 20000) db.data.logs.splice(0, db.data.logs.length - 20000);
    db.save();
    return r;
  },

  'GET /api/chapter-rw': async (req, url) => {
    need(req);
    return { slug: url.searchParams.get('slug'), body: await chapterRw(url.searchParams.get('slug')) };
  },

  // ----- teacher -----
  'GET /api/teacher/stats': async (req) => {
    need(req, 'teacher', 'admin');
    const logs = db.data.logs;
    const byUnit = {};
    const chapters = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/chapters.json'), 'utf8'));
    const unitOfPage = p => chapters.find(c => p >= c.pages[0] && p <= c.pages[1])?.unit;
    for (const l of logs) for (const p of l.pages || []) { const u = unitOfPage(p); if (u) byUnit[u] = (byUnit[u] || 0) + 1; }
    const n = logs.length || 1;
    const lat = logs.map(l => l.latencyMs).sort((a, b) => a - b);
    return {
      total: logs.length,
      learners: new Set(logs.map(l => l.user)).size,
      inBookRate: logs.filter(l => l.in_book).length / n,
      kinyarwandaRate: logs.filter(l => l.lang === 'rw').length / n,
      flagged: logs.filter(l => (l.flags || []).some(f => ALERT_FLAGS.includes(f))).length,
      latencyP50: lat[Math.floor(lat.length * 0.5)] || 0,
      latencyP95: lat[Math.floor(lat.length * 0.95)] || 0,
      costUsd: logs.reduce((s, l) => s + (l.costUsd || 0), 0),
      byUnit: chapters.map(c => ({ unit: c.unit, title: c.title, count: byUnit[c.unit] || 0 })),
      recent: logs.slice(-40).reverse().map(({ t, lang, q, in_book, pages, flags, latencyMs }) => ({ t, lang, q, in_book, pages, flags, latencyMs })),
    };
  },

  'GET /api/teacher/review-items': async (req) => {
    const u = need(req, 'teacher', 'admin');
    const file = path.join(ROOT, 'eval/results/review-items.json');
    let items = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
    if (!items.length) {
      items = db.data.logs.filter(l => l.answer).slice(-15).map((l, i) => ({ id: `log-${l.t}-${i}`, question: l.q, lang: l.lang, hint: l.hint, answer: l.answer, pages: l.pages, model: l.model }));
    }
    const mine = Object.fromEntries(db.data.ratings.filter(r => r.rater === u.id).map(r => [r.item, r]));
    return { items: items.map(it => ({ ...it, myRating: mine[it.id] || null })) };
  },

  'POST /api/teacher/rate': async (req) => {
    const u = need(req, 'teacher', 'admin');
    const { item, accuracy, grounding, pedagogy, language, verdict, comment } = await readJson(req);
    const sc = v => Math.max(0, Math.min(2, Number(v) || 0));
    if (!item || !['acceptable', 'needs_fix', 'unsafe'].includes(verdict)) throw new HttpError(400, 'Item and verdict required.');
    db.data.ratings = db.data.ratings.filter(r => !(r.rater === u.id && r.item === item));
    db.data.ratings.push({ item, rater: u.id, raterName: u.name, accuracy: sc(accuracy), grounding: sc(grounding), pedagogy: sc(pedagogy), language: sc(language), verdict, comment: String(comment || '').slice(0, 500), t: new Date().toISOString() });
    db.save();
    return { ok: true };
  },

  'GET /api/teacher/agreement': async (req) => {
    need(req, 'teacher', 'admin');
    return agreementReport(db.data.ratings);
  },

  // ----- admin -----
  'GET /api/admin/users': async (req) => { need(req, 'admin'); return { users: db.data.users.map(publicUser) }; },

  'POST /api/admin/users': async (req) => {
    need(req, 'admin');
    const { name, email, password, role, school } = await readJson(req);
    if (!ROLES.includes(role)) throw new HttpError(400, 'Invalid role.');
    if (!name || !/^\S+@\S+\.\S+$/.test(String(email || ''))) throw new HttpError(400, 'Name and a valid email are required.');
    const p = passwordProblem(password); if (p) throw new HttpError(400, p);
    if (db.data.users.some(u => u.email === String(email).toLowerCase().trim())) throw new HttpError(409, 'Email already used.');
    return { user: publicUser(createUser({ name, email, password, role, school })) };
  },

  'PATCH /api/admin/users': async (req) => {
    const admin = need(req, 'admin');
    const { id, role, disabled, password } = await readJson(req);
    const u = db.data.users.find(x => x.id === id);
    if (!u) throw new HttpError(404, 'User not found.');
    if (u.id === admin.id && (disabled || (role && role !== 'admin'))) throw new HttpError(400, 'You cannot lock yourself out.');
    if (role) { if (!ROLES.includes(role)) throw new HttpError(400, 'Invalid role.'); u.role = role; }
    if (disabled !== undefined) u.disabled = !!disabled;
    if (password) { const p = passwordProblem(password); if (p) throw new HttpError(400, p); u.pw = hashPassword(password); }
    u.tv = (u.tv || 0) + 1; // revoke existing sessions
    db.save();
    return { user: publicUser(u) };
  },

  'DELETE /api/admin/users': async (req, url) => {
    const admin = need(req, 'admin');
    const id = url.searchParams.get('id');
    if (id === admin.id) throw new HttpError(400, 'You cannot delete yourself.');
    db.data.users = db.data.users.filter(u => u.id !== id); db.save();
    return { ok: true };
  },

  'GET /api/admin/status': async (req) => {
    need(req, 'admin');
    const logs = db.data.logs;
    return { providers: await providerStatus(), defaultProvider: config.defaultProvider, classCode: config.classCode, users: db.data.users.length, questions: logs.length, costUsd: logs.reduce((s, l) => s + (l.costUsd || 0), 0), node: process.version };
  },
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const key = `${req.method} ${url.pathname}`;
  try {
    if (routes[key]) return send(res, 200, await routes[key](req, url));
    if (url.pathname.startsWith('/api/')) throw new HttpError(404, 'Unknown endpoint');
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Method not allowed');
    return serveStatic(req, res, url.pathname);
  } catch (e) {
    const status = e.status || 500;
    if (status >= 500) console.error(key, e);
    send(res, status, { error: status >= 500 ? (e instanceof LLMError ? 'The AI model is not reachable right now. Try again, or use offline mode.' : 'Server error') : e.message });
  }
});

if (process.argv[1] && path.resolve(process.argv[1]) === path.join(ROOT, 'server/index.js')) {
  server.listen(config.port, config.host, () => console.log(`Umwarimu AI on http://${config.host}:${config.port}  (provider: ${config.defaultProvider}, gemini key: ${config.gemini.key ? 'yes' : 'NO'})`));
}

export { server, db };
