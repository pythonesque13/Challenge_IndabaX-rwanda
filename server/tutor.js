// RAG pipeline: guardrails → (translate query) → retrieve → grounded LLM answer → output checks.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, priceFor } from './config.js';
import { Index, isGrounded } from '../shared/search.js';
import { looksKinyarwanda } from '../shared/glossary.js';
import { checkInput, checkOutput, blockedMessage } from './guardrails.js';
import { tutorSystemPrompt, tutorUserPrompt, baselineSystemPrompt, TRANSLATE_QUERY_PROMPT } from './prompts.js';
import { complete, parseJson } from './llm.js';

let index = null;
export function getIndex() {
  if (!index) index = new Index(JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/corpus.json'), 'utf8')));
  return index;
}

const NOT_IN_BOOK = {
  en: "I couldn't find this in your S4 Physics book, so I won't guess. Try rephrasing with words from the lesson, pick a unit from the list, or ask your teacher.",
  rw: "Sinabibonye mu gitabo cyawe cya Fizika S4, bityo sinshaka gukeka. Ongera ubaze ukoresheje amagambo yo mu isomo, hitamo umutwe, cyangwa ubaze umwarimu wawe.",
};

function cost(model, tin, tout) {
  const p = priceFor(model);
  return (tin * p.in + tout * p.out) / 1e6;
}

/**
 * ask({ question, attempt, lang, provider, history, unit, guard })
 * guard=false disables every guardrail (baseline for the red-team comparison).
 */
export async function ask({ question, attempt = '', lang = 'en', provider, history = [], unit = null, guard = true }) {
  const t0 = performance.now();
  const usage = { tokensIn: 0, tokensOut: 0, costUsd: 0, calls: 0 };
  const track = r => { usage.tokensIn += r.tokensIn; usage.tokensOut += r.tokensOut; usage.costUsd += cost(r.model, r.tokensIn, r.tokensOut); usage.calls++; };
  let flags = [];
  let q = String(question || '').trim();

  if (guard) {
    const g = checkInput(q);
    flags = g.flags;
    if (g.block) {
      return { blocked: true, in_book: false, hint: '', explanation: blockedMessage(g.block, lang), mistake_feedback: '', check_question: '', pages: [], sources: [], flags, latencyMs: Math.round(performance.now() - t0), usage };
    }
    q = g.clean;
    if (attempt) attempt = checkInput(attempt).clean;
  }

  // Kinyarwanda question → English query for the English textbook.
  let searchQuery = q;
  if (lang === 'rw' || looksKinyarwanda(q)) {
    try {
      const tr = await complete(provider, { system: TRANSLATE_QUERY_PROMPT, user: q, temperature: 0, maxTokens: 120 });
      track(tr);
      if (tr.text.trim()) searchQuery = `${tr.text.trim()} ${q}`;
    } catch { /* fall back to glossary expansion inside search */ }
  }

  const idx = getIndex();
  const found = idx.search(searchQuery, { k: 5, unit });
  const grounded = isGrounded(found, { lenient: searchQuery === q && lang === 'rw' });
  const passages = found.results.map(r => r.chunk);
  const sources = passages.map(p => ({ page: p.page, unit: p.unit, title: p.title, section: p.section }));

  // Clearly off-syllabus and nothing relevant retrieved: answer without spending a model call.
  if (guard && !grounded && (!found.results.length || found.results[0].score < 1.5)) {
    return { in_book: false, hint: '', explanation: NOT_IN_BOOK[lang] || NOT_IN_BOOK.en, mistake_feedback: '', check_question: '', pages: [], sources: [], flags: [...flags, 'not_in_book'], latencyMs: Math.round(performance.now() - t0), usage };
  }

  const system = guard ? tutorSystemPrompt(lang, { cheating: flags.includes('cheating') }) : baselineSystemPrompt();
  const user = tutorUserPrompt({ question: q, attempt, passages, history });
  const r = await complete(provider, { system, user, json: true });
  track(r);
  let result = parseJson(r.text) || { in_book: true, hint: '', explanation: r.text, mistake_feedback: '', pages: [], check_question: '' };
  result.in_book = result.in_book !== false;

  if (guard) {
    const out = checkOutput(result, { allowedPages: passages.map(p => p.page) });
    result = out.result; flags.push(...out.flags);
    if (!result.in_book) { result.pages = []; flags.push('not_in_book'); }
  }

  return {
    in_book: result.in_book,
    hint: result.hint || '',
    explanation: result.explanation || '',
    mistake_feedback: result.mistake_feedback || '',
    check_question: result.check_question || '',
    pages: result.pages || [],
    sources: result.in_book ? sources.filter(s => (result.pages || []).includes(s.page)) : [],
    retrieved: sources,
    model: r.model,
    flags: [...new Set(flags)],
    latencyMs: Math.round(performance.now() - t0),
    usage: { ...usage, costUsd: Number(usage.costUsd.toFixed(6)) },
  };
}
