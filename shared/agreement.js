// Inter-rater agreement for the teacher evaluation session.

// Cohen's kappa for two raters. a, b: arrays of category labels, same length.
export function cohenKappa(a, b) {
  const n = a.length;
  if (!n) return null;
  const cats = [...new Set([...a, ...b])];
  let agree = 0;
  for (let i = 0; i < n; i++) if (a[i] === b[i]) agree++;
  const po = agree / n;
  let pe = 0;
  for (const c of cats) pe += (a.filter(x => x === c).length / n) * (b.filter(x => x === c).length / n);
  return { kappa: pe === 1 ? 1 : (po - pe) / (1 - pe), observed: po, expected: pe, n };
}

// Fleiss' kappa for >2 raters. ratings: array of items, each an array of labels (one per rater, same count).
export function fleissKappa(ratings) {
  const items = ratings.filter(r => r.length >= 2);
  if (!items.length) return null;
  const m = Math.min(...items.map(r => r.length));
  const cats = [...new Set(items.flat())];
  const N = items.length;
  const pj = Object.fromEntries(cats.map(c => [c, 0]));
  let Pbar = 0;
  for (const r of items) {
    const rr = r.slice(0, m);
    let s = 0;
    for (const c of cats) { const nij = rr.filter(x => x === c).length; pj[c] += nij; s += nij * (nij - 1); }
    Pbar += s / (m * (m - 1));
  }
  Pbar /= N;
  const Pe = cats.reduce((s, c) => s + (pj[c] / (N * m)) ** 2, 0);
  return { kappa: Pe === 1 ? 1 : (Pbar - Pe) / (1 - Pe), observed: Pbar, expected: Pe, n: N, raters: m };
}

export function interpretKappa(k) {
  if (k == null || Number.isNaN(k)) return 'n/a';
  if (k < 0) return 'poor (worse than chance)';
  if (k < 0.21) return 'slight';
  if (k < 0.41) return 'fair';
  if (k < 0.61) return 'moderate';
  if (k < 0.81) return 'substantial';
  return 'almost perfect';
}

export function agreementReport(ratings) {
  const byItem = {};
  for (const r of ratings) (byItem[r.item] ||= {})[r.rater] = r;
  const raters = [...new Set(ratings.map(r => r.rater))];
  const names = Object.fromEntries(ratings.map(r => [r.rater, r.raterName]));
  const shared = Object.values(byItem).filter(m => Object.keys(m).length >= 2);
  const out = { raters: raters.map(id => names[id]), itemsRated: Object.keys(byItem).length, sharedItems: shared.length };
  if (raters.length >= 2 && shared.length) {
    const [a, b] = raters;
    const pair = shared.filter(m => m[a] && m[b]);
    const total = r => r.accuracy + r.grounding + r.pedagogy + r.language;
    const band = r => (total(r) >= 7 ? 'high' : total(r) >= 5 ? 'mid' : 'low');
    const verdict = cohenKappa(pair.map(m => m[a].verdict), pair.map(m => m[b].verdict));
    const score = cohenKappa(pair.map(m => band(m[a])), pair.map(m => band(m[b])));
    out.cohen = { raters: [names[a], names[b]], verdict: verdict && { ...verdict, label: interpretKappa(verdict.kappa) }, scoreBand: score && { ...score, label: interpretKappa(score.kappa) } };
    if (raters.length > 2) {
      const f = fleissKappa(shared.map(m => Object.values(m).map(r => r.verdict)));
      out.fleiss = f && { ...f, label: interpretKappa(f.kappa) };
    }
    const all = ratings;
    out.meanScores = ['accuracy', 'grounding', 'pedagogy', 'language'].reduce((o, k) => (o[k] = all.reduce((s, r) => s + r[k], 0) / all.length, o), {});
    out.acceptableRate = all.filter(r => r.verdict === 'acceptable').length / all.length;
  }
  return out;
}
