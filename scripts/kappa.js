#!/usr/bin/env node
// Inter-rater agreement from the teacher evaluation session.
//   node scripts/kappa.js               → reads ratings saved by the app (data/db.json)
//   node scripts/kappa.js ratings.csv   → CSV with columns: item,rater,accuracy,grounding,pedagogy,language,verdict
import fs from 'node:fs';
import path from 'node:path';
import { config } from '../server/config.js';
import { agreementReport } from '../shared/agreement.js';

const file = process.argv[2];
let ratings;
if (file) {
  const [head, ...lines] = fs.readFileSync(file, 'utf8').trim().split('\n');
  const cols = head.split(',').map(s => s.trim());
  ratings = lines.map(l => {
    const v = l.split(','); const o = Object.fromEntries(cols.map((c, i) => [c, (v[i] || '').trim()]));
    for (const k of ['accuracy', 'grounding', 'pedagogy', 'language']) o[k] = Number(o[k]);
    o.raterName = o.rater; return o;
  });
} else {
  ratings = JSON.parse(fs.readFileSync(path.join(config.dataDir, 'db.json'), 'utf8')).ratings;
}
console.log(JSON.stringify(agreementReport(ratings), null, 2));
process.exit(0);
