#!/usr/bin/env node
// Copies front-end libraries from node_modules into public/vendor (served and cached offline, no CDN).
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const V = path.join(ROOT, 'public/vendor');
fs.mkdirSync(path.join(V, 'fonts'), { recursive: true });
const cp = (from, to) => fs.copyFileSync(path.join(ROOT, 'node_modules', from), path.join(V, to));
cp('katex/dist/katex.min.js', 'katex.min.js');
cp('katex/dist/contrib/auto-render.min.js', 'auto-render.min.js');
cp('katex/dist/katex.min.css', 'katex.min.css');
for (const f of fs.readdirSync(path.join(ROOT, 'node_modules/katex/dist/fonts')).filter(f => f.endsWith('.woff2')))
  cp(`katex/dist/fonts/${f}`, `fonts/${f}`);
cp('marked/marked.min.js', 'marked.min.js');
console.log('vendor files copied to public/vendor');
