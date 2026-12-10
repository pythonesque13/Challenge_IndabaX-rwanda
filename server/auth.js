import crypto from 'node:crypto';

export const ROLES = ['admin', 'teacher', 'student'];

export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}

export function verifyPassword(password, stored) {
  const [, salt, hash] = String(stored).split('$');
  if (!salt || !hash) return false;
  const h = crypto.scryptSync(password, Buffer.from(salt, 'base64'), 64, { N: 16384, r: 8, p: 1 });
  return crypto.timingSafeEqual(h, Buffer.from(hash, 'base64'));
}

// Strong-enough policy for school accounts: 8+ chars, letters and digits, not trivially common.
const COMMON = new Set(['password1', '12345678', 'azerty123', 'qwerty123', 'rwanda123', 'password', 'umwarimu1']);
export function passwordProblem(pw) {
  if (typeof pw !== 'string' || pw.length < 8) return 'Password must have at least 8 characters.';
  if (!/[a-zA-Z]/.test(pw) || !/\d/.test(pw)) return 'Password must contain letters and digits.';
  if (COMMON.has(pw.toLowerCase())) return 'This password is too common.';
  return null;
}

const b64u = b => Buffer.from(b).toString('base64url');

// Signed token (HMAC-SHA256, JWT-like), 12 h lifetime. tv = token version, bumped to revoke sessions.
export function signToken(user, secret, ttlSec = 12 * 3600) {
  const payload = b64u(JSON.stringify({ sub: user.id, role: user.role, tv: user.tv || 0, exp: Math.floor(Date.now() / 1000) + ttlSec }));
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyToken(token, secret) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
  if (data.exp < Date.now() / 1000) return null;
  return data;
}

// Sliding-window rate limiter keyed by string (IP, user id...).
export class RateLimiter {
  constructor(max, windowMs) { this.max = max; this.windowMs = windowMs; this.hits = new Map(); }
  allow(key) {
    const now = Date.now();
    const arr = (this.hits.get(key) || []).filter(t => now - t < this.windowMs);
    if (arr.length >= this.max) { this.hits.set(key, arr); return false; }
    arr.push(now); this.hits.set(key, arr);
    return true;
  }
}

export function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, role: u.role, school: u.school || '', createdAt: u.createdAt, disabled: !!u.disabled };
}
