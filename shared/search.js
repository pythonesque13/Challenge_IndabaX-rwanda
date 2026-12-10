// BM25 search shared by the server (online RAG) and the browser (offline mode).
// No dependencies: it must run in Node and in a service-worker-cached page.

import { expandKinyarwanda } from './glossary.js';

const STOP = new Set(`a an the of to in on at for and or but is are was were be been being it its this that these those
with by from as into than then so if what which who whom how why when where do does did can could should would will
i you he she we they me my your our their there here not no yes about also just very more most much many some any each
explain tell give show please define definition meaning mean find calculate`.split(/\s+/));

export function normalize(text) {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\$[^$]*\$/g, m => ' ' + m.replace(/[\\{}^_$]/g, ' ') + ' ');
}

function stem(w) {
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (w.length > 4 && /(ch|sh|x|ss|z)es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  if (w.length > 5 && w.endsWith('ed')) return w.slice(0, -2);
  return w;
}

export function tokenize(text) {
  return normalize(text)
    .split(/[^a-z0-9]+/)
    .filter(w => w.length > 1 && !STOP.has(w))
    .map(stem);
}

export class Index {
  constructor(chunks, { k1 = 1.4, b = 0.75 } = {}) {
    this.chunks = chunks;
    this.k1 = k1; this.b = b;
    this.docs = chunks.map(c => {
      // Titles and section names are weighted by repetition.
      const toks = tokenize(`${c.title} ${c.section} ${c.section} ${c.text}`);
      const tf = new Map();
      for (const t of toks) tf.set(t, (tf.get(t) || 0) + 1);
      return { tf, len: toks.length };
    });
    this.avgLen = this.docs.reduce((s, d) => s + d.len, 0) / Math.max(1, this.docs.length);
    this.df = new Map();
    for (const d of this.docs) for (const t of d.tf.keys()) this.df.set(t, (this.df.get(t) || 0) + 1);
  }

  idf(t) {
    const n = this.docs.length, df = this.df.get(t) || 0;
    return Math.log(1 + (n - df + 0.5) / (df + 0.5));
  }

  // Returns [{chunk, score, coverage}] sorted by score.
  // coverage = share of the query's known terms found in the chunk; used to decide "not in the book".
  search(query, { k = 4, unit = null } = {}) {
    const q = [...new Set(tokenize(expandKinyarwanda(query)))];
    const known = q.filter(t => this.df.has(t));
    const out = [];
    this.docs.forEach((d, i) => {
      if (unit && this.chunks[i].unit !== unit) return;
      let score = 0, hits = 0;
      for (const t of known) {
        const f = d.tf.get(t);
        if (!f) continue;
        hits++;
        score += this.idf(t) * (f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + this.b * d.len / this.avgLen));
      }
      if (score > 0) out.push({ chunk: this.chunks[i], score, coverage: known.length ? hits / known.length : 0 });
    });
    out.sort((a, b) => b.score - a.score);
    return { results: out.slice(0, k), queryTerms: q, knownTerms: known };
  }
}

// Heuristic grounding check: is the best passage relevant enough to answer from?
// lenient: for Kinyarwanda queries searched without translation (offline), where many words are unknown.
export function isGrounded({ results, queryTerms, knownTerms }, { lenient = false } = {}) {
  if (!results.length || knownTerms.length === 0) return false;
  const top = results[0];
  if (lenient) return top.score >= 1.2;
  // Most query words unknown to the whole book → probably off-syllabus.
  if (queryTerms.length >= 3 && knownTerms.length / queryTerms.length < 0.5) return false;
  if (top.coverage === 1) return top.score >= 2.2;
  return top.score >= 4 && top.coverage >= 0.5;
}
