import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

// Minimal .env loader (no dependency). Real environment variables win.
const envFile = path.join(ROOT, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const env = process.env;

export const config = {
  port: Number(env.PORT || 3000),
  host: env.HOST || '0.0.0.0',
  dataDir: path.resolve(ROOT, env.DATA_DIR || 'data'),
  secret: env.AUTH_SECRET || '',
  adminEmail: env.ADMIN_EMAIL || 'admin@umwarimu.rw',
  adminPassword: env.ADMIN_PASSWORD || '',
  classCode: env.CLASS_CODE || 'S4-PHYSICS',
  openai: {
    key: env.OPENAI_API_KEY || '',
    model: env.OPENAI_MODEL || 'gpt-4o-mini',
  },
  gemini: {
    key: env.GEMINI_API_KEY || '',
    model: env.GEMINI_MODEL || 'gemini-2.5-flash',
    fastModel: env.GEMINI_FAST_MODEL || 'gemini-2.5-flash-lite',
  },
  ollama: {
    url: env.OLLAMA_URL || 'http://127.0.0.1:11434',
    model: env.OLLAMA_MODEL || 'qwen2.5:3b',
  },
  defaultProvider: env.DEFAULT_PROVIDER || 'openai',
  askPerMinute: Number(env.ASK_PER_MINUTE || 12),
  askPerDay: Number(env.ASK_PER_DAY || 150),
};

// USD per million tokens (public list prices). Check before quoting:
// https://openai.com/api/pricing  https://ai.google.dev/pricing
export const PRICES = {
  'gpt-4.1-mini': { in: 0.40, out: 1.60 },
  'gpt-4.1-nano': { in: 0.10, out: 0.40 },
  'gpt-4.1': { in: 2.00, out: 8.00 },
  'gpt-4o-mini': { in: 0.15, out: 0.60 },
  'gpt-4o': { in: 2.50, out: 10.0 },
  'gpt-5-mini': { in: 0.25, out: 2.00 },
  'gpt-5-nano': { in: 0.05, out: 0.40 },
  'gpt-5': { in: 1.25, out: 10.0 },
  'gemini-2.5-flash': { in: 0.30, out: 2.50 },
  'gemini-2.5-flash-lite': { in: 0.10, out: 0.40 },
  'gemini-2.5-pro': { in: 1.25, out: 10.0 },
  'gemini-2.0-flash': { in: 0.10, out: 0.40 },
  'gemini-3-flash': { in: 0.50, out: 3.0 },
  ollama: { in: 0, out: 0 },
};

export function priceFor(model) {
  if (model.startsWith('ollama:')) return PRICES.ollama;
  return PRICES[model] || Object.entries(PRICES).sort((a, b) => b[0].length - a[0].length).find(([k]) => model.startsWith(k))?.[1] || { in: 0, out: 0 };
}
