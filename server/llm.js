// Model providers: OpenAI and Google Gemini (cloud), Ollama (open model run locally).
import { config } from './config.js';

export class LLMError extends Error {}

async function fetchJson(url, opts, timeoutMs = 60000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { ...opts, signal: ctrl.signal });
    const body = await r.text();
    if (!r.ok) throw new LLMError(`${r.status} ${body.slice(0, 300)}`);
    return JSON.parse(body);
  } catch (e) {
    if (e.name === 'AbortError') throw new LLMError('timeout');
    throw e instanceof LLMError ? e : new LLMError(e.message);
  } finally { clearTimeout(t); }
}

async function gemini({ system, user, json, model, temperature = 0.3, maxTokens = 1200 }) {
  if (!config.gemini.key) throw new LLMError('GEMINI_API_KEY missing');
  const m = model || config.gemini.model;
  const generationConfig = { temperature, maxOutputTokens: maxTokens };
  if (json) generationConfig.responseMimeType = 'application/json';
  // Flash 2.5 "thinks" by default: switched off for speed and cost (tutoring answers are short).
  if (/2\.5-flash(?!-lite)/.test(m)) generationConfig.thinkingConfig = { thinkingBudget: 0 };
  const data = await fetchJson(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': config.gemini.key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig,
    }),
  });
  const text = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
  const u = data.usageMetadata || {};
  return { text, model: m, tokensIn: u.promptTokenCount || 0, tokensOut: (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0) };
}

async function openai({ system, user, json, model, temperature = 0.3, maxTokens = 1200 }) {
  if (!config.openai.key) throw new LLMError('OPENAI_API_KEY missing');
  const m = model || config.openai.model;
  const reasoning = /^(gpt-5|o\d)/.test(m);
  const body = {
    model: m,
    messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
    ...(json ? { response_format: { type: 'json_object' } } : {}),
    // Reasoning models: minimal effort for speed and cost; they do not accept temperature.
    ...(reasoning ? { reasoning_effort: /^gpt-5(\.\d)?-?(mini|nano)?$|^gpt-5-(mini|nano)/.test(m) ? 'minimal' : 'low', max_completion_tokens: maxTokens + 2000 } : { temperature, max_tokens: maxTokens }),
  };
  const data = await fetchJson('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${config.openai.key}` },
    body: JSON.stringify(body),
  });
  const u = data.usage || {};
  return { text: data.choices?.[0]?.message?.content || '', model: m, tokensIn: u.prompt_tokens || 0, tokensOut: u.completion_tokens || 0 };
}

async function ollama({ system, user, json, model, temperature = 0.3 }) {
  const m = model || config.ollama.model;
  const data = await fetchJson(`${config.ollama.url}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model: m, stream: false, ...(json ? { format: 'json' } : {}),
      options: { temperature, num_ctx: 4096 },
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
    }),
  }, 180000);
  return { text: data.message?.content || '', model: `ollama:${m}`, tokensIn: data.prompt_eval_count || 0, tokensOut: data.eval_count || 0 };
}

// provider: "openai" | "gemini" | "ollama", optionally ":<model>"
export async function complete(provider, args) {
  const [kind, ...rest] = String(provider || config.defaultProvider).split(':');
  const model = rest.join(':') || args.model;
  const t0 = performance.now();
  const fn = { ollama, openai, gemini }[kind] || openai;
  const out = await fn({ ...args, model });
  return { ...out, latencyMs: Math.round(performance.now() - t0) };
}

export function parseJson(text) {
  try { return JSON.parse(text); } catch {}
  const m = String(text).match(/\{[\s\S]*\}/);
  if (m) { try { return JSON.parse(m[0]); } catch {} }
  return null;
}

export async function providerStatus() {
  const status = { openai: { configured: !!config.openai.key, model: config.openai.model }, gemini: { configured: !!config.gemini.key, model: config.gemini.model }, ollama: { url: config.ollama.url, model: config.ollama.model, up: false } };
  try {
    const r = await fetchJson(`${config.ollama.url}/api/tags`, {}, 1500);
    status.ollama.up = true;
    status.ollama.models = (r.models || []).map(m => m.name);
  } catch {}
  return status;
}
