#!/usr/bin/env node
// Pre-translates the 10 units into Kinyarwanda with Gemini, so they are available offline in the PWA.
//   node scripts/translate.js [--force]
// Output: content/translations/rw/<unit>.md (marked machine_translated: true), then re-run ingest.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT } from '../server/config.js';
import { complete } from '../server/llm.js';
import { TRANSLATE_CHAPTER_PROMPT } from '../server/prompts.js';

const force = process.argv.includes('--force');
const chapters = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/chapters.json'), 'utf8'));
const out = path.join(ROOT, 'content/translations/rw');
fs.mkdirSync(out, { recursive: true });

for (const ch of chapters) {
  const file = path.join(out, `${ch.slug}.md`);
  if (fs.existsSync(file) && !force) { console.log(`skip ${ch.slug}`); continue; }
  for (let k = 0; k < 4; k++) {
    try {
      const r = await complete('openai:gpt-4.1', { system: TRANSLATE_CHAPTER_PROMPT, user: ch.body, temperature: 0.2, maxTokens: 8000 });
      const pagesIn = (ch.body.match(/<!--\s*page:/g) || []).length;
      const pagesOut = (r.text.match(/<!--\s*page:/g) || []).length;
      if (pagesOut !== pagesIn) throw new Error(`page markers changed (${pagesIn} → ${pagesOut})`);
      fs.writeFileSync(file, `---\nunit: ${ch.unit}\nmachine_translated: true\nmodel: ${r.model}\n---\n${r.text.trim()}\n`);
      console.log(`ok   ${ch.slug} (${r.latencyMs} ms)`);
      break;
    } catch (e) {
      console.log(`retry ${ch.slug}: ${e.message.slice(0, 120)}`);
      await new Promise(res => setTimeout(res, 5000 * 2 ** k));
    }
  }
}
execFileSync('node', [path.join(ROOT, 'scripts/ingest.js')], { stdio: 'inherit' });
