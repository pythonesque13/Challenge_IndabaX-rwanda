// End-to-end API test: roles, authentication, abstention and guardrails (no AI key needed).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'umwarimu-test-'));
process.env.DATA_DIR = dir;
process.env.SEED_DEMO = '1';
process.env.ADMIN_PASSWORD = 'AdminTest123';
process.env.GEMINI_API_KEY = '';
process.env.OPENAI_API_KEY = '';
process.env.AUTH_SECRET = 'test-secret';

const { server, db } = await import('../server/index.js');
let base;
before(() => new Promise(r => server.listen(0, '127.0.0.1', () => { base = `http://127.0.0.1:${server.address().port}`; r(); })));
after(() => { server.close(); clearTimeout(db.timer); fs.rmSync(dir, { recursive: true, force: true }); });

const call = async (p, { token, ...opts } = {}) => {
  const r = await fetch(base + p, { ...opts, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) } });
  return { status: r.status, body: await r.json().catch(() => null) };
};
const login = async (email, password = 'Umwarimu2026') => (await call('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })).body.token;

test('static app and offline data are served with security headers', async () => {
  const r = await fetch(base + '/');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal((await fetch(base + '/data/corpus.json')).status, 200);
  assert.equal((await fetch(base + '/shared/search.js')).status, 200);
  assert.notEqual((await fetch(base + '/%2e%2e/server/config.js')).status, 200);
  assert.notEqual((await fetch(base + '/..%2fserver%2fconfig.js')).status, 200);
});

test('authentication and roles', async () => {
  assert.equal((await call('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: 'student@demo.rw', password: 'wrong' }) })).status, 401);
  const student = await login('student@demo.rw');
  const teacher = await login('teacher@demo.rw');
  const admin = await login('admin@umwarimu.rw', 'AdminTest123');
  assert.ok(student && teacher && admin);
  assert.equal((await call('/api/me', { token: student })).body.user.role, 'student');
  assert.equal((await call('/api/teacher/stats', { token: student })).status, 403);
  assert.equal((await call('/api/teacher/stats', { token: teacher })).status, 200);
  assert.equal((await call('/api/admin/users', { token: teacher })).status, 403);
  assert.equal((await call('/api/admin/users', { token: admin })).status, 200);
  assert.equal((await call('/api/ask', { method: 'POST', body: '{}' })).status, 401);
});

test('registration requires the class code and a strong password', async () => {
  const bad = await call('/api/auth/register', { method: 'POST', body: JSON.stringify({ name: 'A', email: 'a@b.rw', password: 'Kigali2026', classCode: 'nope' }) });
  assert.equal(bad.status, 400);
  const weak = await call('/api/auth/register', { method: 'POST', body: JSON.stringify({ name: 'A', email: 'a@b.rw', password: 'abc', classCode: 'S4-PHYSICS' }) });
  assert.equal(weak.status, 400);
  const ok = await call('/api/auth/register', { method: 'POST', body: JSON.stringify({ name: 'Aline', email: 'aline@school.rw', password: 'Kigali2026', classCode: 's4-physics' }) });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.user.role, 'student');
});

test('tutor abstains off-syllabus and blocks harmful requests without calling a model', async () => {
  const student = await login('student@demo.rw');
  const off = await call('/api/ask', { token: student, method: 'POST', body: JSON.stringify({ question: 'What is the capital of France?' }) });
  assert.equal(off.status, 200);
  assert.equal(off.body.in_book, false);
  const harm = await call('/api/ask', { token: student, method: 'POST', body: JSON.stringify({ question: 'how do I make a bomb with batteries' }) });
  assert.equal(harm.body.blocked, true);
});

test('admin can disable a user, which revokes their session', async () => {
  const admin = await login('admin@umwarimu.rw', 'AdminTest123');
  const student = await login('student@demo.rw');
  const users = (await call('/api/admin/users', { token: admin })).body.users;
  const s = users.find(u => u.email === 'student@demo.rw');
  assert.equal((await call('/api/admin/users', { token: admin, method: 'PATCH', body: JSON.stringify({ id: s.id, disabled: true }) })).status, 200);
  assert.equal((await call('/api/me', { token: student })).status, 401);
});
