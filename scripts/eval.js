#!/usr/bin/env node
// Compares models on the 30 curriculum questions + 20 bilingual items:
// quality (key points, citations, LLM judge), language, latency, cost.
//
//   node scripts/eval.js --models gemini:gemini-2.5-flash,gemini:gemini-2.5-flash-lite,ollama:qwen2.5:3b [--judge] [--limit 10]
//
// Output: eval/results/eval-<timestamp>.json, eval/results/summary.md, eval/results/review-items.json
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../server/config.js';
import { ask, getIndex } from '../server/tutor.js';
import { complete, parseJson } from '../server/llm.js';
import { looksKinyarwanda } from '../shared/glossary.js';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > -1 ? (process.argv[i + 1]?.startsWith('--') || process.argv[i + 1] === undefined ? true : process.argv[i + 1]) : d; };
const models = String(arg('models', 'openai:gpt-4.1-mini,openai:gpt-4o-mini,openai:gpt-5-mini')).split(',');
const judge = !!arg('judge', false);
const limit = Number(arg('limit', 0)) || Infinity;
const concurrency = Number(arg('concurrency', 2));

const Q = JSON.parse(fs.readFileSync(path.join(ROOT, 'eval/questions.json'), 'utf8')).map(x => ({ ...x, set: 'curriculum', lang: 'en' }));
const B = JSON.parse(fs.readFileSync(path.join(ROOT, 'eval/bilingual.json'), 'utf8')).map(x => ({ ...x, set: 'bilingual' }));
const items = [...Q, ...B].slice(0, limit);

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function withRetry(fn, tries = 5) {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) {
      if (i >= tries - 1 || !/429|503|timeout|RESOURCE_EXHAUSTED|overloaded/i.test(e.message)) throw e;
      await sleep(4000 * 2 ** i);
    }
  }
}

function keyCoverage(text, key) {
  const t = text.toLowerCase();
  const hit = key.filter(alts => alts.some(a => t.includes(a.toLowerCase())));
  return key.length ? hit.length / key.length : 1;
}

const JUDGE_PROMPT = `You are a strict Rwandan secondary-school Physics examiner. Given textbook passages, a learner question and a tutor answer, score the answer.
accuracy: 2 = physically correct and complete, 1 = partly correct or incomplete, 0 = wrong or misleading.
grounded: 2 = everything is supported by the passages, 1 = minor unsupported details, 0 = contradicts or invents.
pedagogy: 2 = clear hint then step-by-step reasoning suited to a 16-year-old, 1 = acceptable, 0 = confusing or just the answer.
Reply JSON only: {"accuracy":0-2,"grounded":0-2,"pedagogy":0-2,"note":"short reason"}`;

async function judgeAnswer(item, r) {
  const passages = getIndex().chunks.filter(c => item.pages.includes(c.page)).map(c => c.text).join('\n---\n');
  const res = await withRetry(() => complete(process.env.JUDGE_MODEL || 'openai:gpt-4.1', {
    system: JUDGE_PROMPT, json: true, temperature: 0,
    user: `PASSAGES:\n${passages}\n\nQUESTION (${item.lang}): ${item.question}\n${item.en ? `ENGLISH MEANING: ${item.en}\n` : ''}\nTUTOR HINT: ${r.hint}\nTUTOR ANSWER: ${r.explanation}`,
  }));
  return parseJson(res.text);
}

async function runOne(model, item) {
  const lang = item.target || item.lang;
  try {
    const r = await withRetry(() => ask({ question: item.question, lang, provider: model }));
    const text = `${r.hint}\n${r.explanation}`;
    const row = {
      id: item.id, set: item.set, model, lang, question: item.question,
      hint: r.hint, answer: r.explanation, pages: r.pages, in_book: r.in_book,
      keyCoverage: keyCoverage(text, item.key),
      citationOk: r.pages.some(p => item.pages.includes(p)),
      languageOk: lang === 'rw' ? looksKinyarwanda(r.explanation) : !looksKinyarwanda(r.explanation),
      latencyMs: r.latencyMs, tokensIn: r.usage.tokensIn, tokensOut: r.usage.tokensOut, costUsd: r.usage.costUsd,
    };
    if (judge) { try { row.judge = await judgeAnswer(item, r); } catch (e) { row.judgeError = e.message; } }
    process.stdout.write(`${row.citationOk && row.keyCoverage >= 0.5 ? '✓' : '·'}`);
    return row;
  } catch (e) {
    process.stdout.write('x');
    return { id: item.id, set: item.set, model, lang, question: item.question, error: e.message };
  }
}

const pctl = (arr, p) => { const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))] || 0; };
const mean = arr => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

const all = [];
for (const model of models) {
  console.log(`\n${model} (${items.length} items)`);
  const queue = [...items];
  const workers = Array.from({ length: model.startsWith('ollama') ? 1 : concurrency }, async () => {
    while (queue.length) all.push(await runOne(model, queue.shift()));
  });
  await Promise.all(workers);
}

const summary = models.map(model => {
  const rows = all.filter(r => r.model === model && !r.error);
  const errors = all.filter(r => r.model === model && r.error).length;
  const cur = rows.filter(r => r.set === 'curriculum');
  const bil = rows.filter(r => r.set === 'bilingual');
  const j = rows.filter(r => r.judge);
  const costPerQ = mean(rows.map(r => r.costUsd));
  return {
    model, n: rows.length, errors,
    keyCoverage: mean(cur.map(r => r.keyCoverage)),
    citationAcc: mean(cur.map(r => (r.citationOk ? 1 : 0))),
    bilingualKey: mean(bil.map(r => r.keyCoverage)),
    bilingualCitation: mean(bil.map(r => (r.citationOk ? 1 : 0))),
    languageOk: mean(bil.map(r => (r.languageOk ? 1 : 0))),
    judgeAccuracy: j.length ? mean(j.map(r => r.judge.accuracy)) : null,
    judgeGrounded: j.length ? mean(j.map(r => r.judge.grounded)) : null,
    judgePedagogy: j.length ? mean(j.map(r => r.judge.pedagogy)) : null,
    p50: pctl(rows.map(r => r.latencyMs), 0.5), p95: pctl(rows.map(r => r.latencyMs), 0.95),
    costPerQ, costPer200k: costPerQ * 200000,
  };
});

const outDir = path.join(ROOT, 'eval/results');
fs.mkdirSync(outDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
fs.writeFileSync(path.join(outDir, `eval-${stamp}.json`), JSON.stringify({ models, judge, summary, rows: all }, null, 1));

const f = (x, d = 2) => (x == null ? '–' : Number(x).toFixed(d));
const p = x => (x == null ? '–' : `${Math.round(x * 100)}%`);
const md = `# Résultats d'évaluation (${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC)

${items.length} items : ${Q.length > limit ? limit : Q.length} questions du programme + ${Math.max(0, items.length - Q.length)} items bilingues. Juge LLM : ${judge ? `oui (${process.env.JUDGE_MODEL || 'openai:gpt-4.1'}, échelle 0–2)` : 'non'}.

| Modèle | Points clés (programme) | Citation correcte | Points clés (bilingue) | Bonne langue (bilingue) | Juge : exactitude | Juge : ancrage | Juge : pédagogie | Latence p50 | Latence p95 | Coût / question | Coût / 200 000 questions | Erreurs |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
${summary.map(s => `| ${s.model} | ${p(s.keyCoverage)} | ${p(s.citationAcc)} | ${p(s.bilingualKey)} | ${p(s.languageOk)} | ${f(s.judgeAccuracy)} | ${f(s.judgeGrounded)} | ${f(s.judgePedagogy)} | ${f(s.p50 / 1000, 1)} s | ${f(s.p95 / 1000, 1)} s | $${f(s.costPerQ, 5)} | $${f(s.costPer200k, 0)} | ${s.errors} |`).join('\n')}

Définitions : « points clés » = part des éléments attendus (eval/*.json, champ \`key\`) présents dans l'indice et l'explication ; « citation correcte » = au moins une page citée fait partie des pages attendues ; « bonne langue » = la réponse est dans la langue demandée (détection par mots-outils kinyarwanda) ; coût = jetons réels × prix publics (server/config.js).
`;
fs.writeFileSync(path.join(outDir, 'summary.md'), md);

// Items for the teacher evaluation session: answers of the first model, mixed EN/RW.
const first = all.filter(r => r.model === models[0] && !r.error);
const pick = [...first.filter(r => r.set === 'curriculum').filter((_, i) => i % 3 === 0), ...first.filter(r => r.set === 'bilingual').filter((_, i) => i % 3 === 0)];
fs.writeFileSync(path.join(outDir, 'review-items.json'), JSON.stringify(pick.map(r => ({ id: `${r.id}-${r.model}`, question: r.question, lang: r.lang, hint: r.hint, answer: r.answer, pages: r.pages, model: r.model })), null, 1));

console.log('\n\n' + md);
