#!/usr/bin/env node
// Extracts and structures the course material into chunks with metadata
// (subject, unit, topic/section, page).
//
// Sources:
//   content/chapters/*.md      → structured chapters (page markers: <!-- page: N -->)
//   content/pdf/*.pdf          → textbooks, digital or scanned. Text layer via `pdftotext`,
//                                 OCR fallback via `pdftoppm` + `tesseract` for scanned pages.
//   content/translations/rw/*.md → Kinyarwanda versions of the chapters (scripts/translate.js)
//
// Output: public/data/corpus.json and public/data/chapters.json (cached by the PWA for offline use).

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import os from 'node:os';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CH_DIR = path.join(ROOT, 'content/chapters');
const PDF_DIR = path.join(ROOT, 'content/pdf');
const RW_DIR = path.join(ROOT, 'content/translations/rw');
const OUT_DIR = path.join(ROOT, 'public/data');

function parseFrontmatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return { meta: {}, body: src };
  const meta = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  if (meta.unit) meta.unit = Number(meta.unit);
  return { meta, body: src.slice(m[0].length) };
}

function splitPages(body) {
  const parts = body.split(/<!--\s*page:\s*(\d+)\s*-->/);
  const pages = [];
  for (let i = 1; i < parts.length; i += 2) pages.push({ page: Number(parts[i]), text: parts[i + 1].trim() });
  return pages.length ? pages : [{ page: 1, text: body.trim() }];
}

// One chunk per "## " section within a page; a section continuing on the next page keeps its name.
function chunkPage(meta, { page, text }, lastSection) {
  const chunks = [];
  let section = lastSection || meta.title;
  let buf = [];
  const flush = () => {
    const t = buf.join('\n').trim();
    if (t.replace(/^#.*$/gm, '').trim().length > 20) {
      chunks.push({
        id: `u${meta.unit}-p${page}-${chunks.length}`,
        subject: meta.subject || 'Physics', level: meta.level || 'S4',
        unit: meta.unit, title: meta.title, section, page, text: t,
      });
    }
    buf = [];
  };
  for (const line of text.split('\n')) {
    const h = line.match(/^##\s+(.*)/);
    if (h) { flush(); section = h[1].replace(/^\d+(\.\d+)*\s*/, ''); }
    if (!/^#\s/.test(line)) buf.push(line);
  }
  flush();
  return { chunks, section };
}

function have(cmd) {
  try { execFileSync('which', [cmd], { stdio: 'ignore' }); return true; } catch { return false; }
}

function pdfPages(file) {
  const info = execFileSync('pdfinfo', [file]).toString();
  const n = Number(info.match(/Pages:\s+(\d+)/)[1]);
  const pages = [];
  for (let p = 1; p <= n; p++) {
    let text = execFileSync('pdftotext', ['-layout', '-f', String(p), '-l', String(p), file, '-']).toString();
    if (text.trim().length < 40 && have('tesseract') && have('pdftoppm')) {
      // Scanned page: rasterise and OCR it.
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ocr-'));
      execFileSync('pdftoppm', ['-r', '300', '-f', String(p), '-l', String(p), '-png', file, path.join(tmp, 'pg')]);
      const img = fs.readdirSync(tmp).find(f => f.endsWith('.png'));
      text = execFileSync('tesseract', [path.join(tmp, img), '-', '-l', 'eng']).toString();
      fs.rmSync(tmp, { recursive: true, force: true });
      console.log(`  OCR page ${p}`);
    }
    pages.push({ page: p, text: text.replace(/[ \t]{3,}/g, ' | ').trim() });
  }
  return pages;
}

const corpus = [];
const chapters = [];

for (const f of fs.readdirSync(CH_DIR).filter(f => f.endsWith('.md')).sort()) {
  const { meta, body } = parseFrontmatter(fs.readFileSync(path.join(CH_DIR, f), 'utf8'));
  const pages = splitPages(body);
  let section = null;
  for (const pg of pages) {
    const r = chunkPage(meta, pg, section);
    corpus.push(...r.chunks); section = r.section;
  }
  const rwFile = path.join(RW_DIR, f);
  const rw = fs.existsSync(rwFile) ? parseFrontmatter(fs.readFileSync(rwFile, 'utf8')).body : null;
  chapters.push({
    unit: meta.unit, slug: f.replace(/\.md$/, ''), title: meta.title, title_rw: meta.title_rw,
    subject: meta.subject, level: meta.level,
    pages: [pages[0].page, pages.at(-1).page], body, body_rw: rw,
  });
}

if (fs.existsSync(PDF_DIR)) {
  for (const f of fs.readdirSync(PDF_DIR).filter(f => f.endsWith('.pdf'))) {
    console.log(`PDF ${f}`);
    const meta = { unit: 100 + chapters.length, title: f.replace(/\.pdf$/, ''), subject: 'Physics', level: 'S4' };
    for (const pg of pdfPages(path.join(PDF_DIR, f))) corpus.push(...chunkPage(meta, pg, null).chunks);
  }
}

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'corpus.json'), JSON.stringify(corpus));
fs.writeFileSync(path.join(OUT_DIR, 'chapters.json'), JSON.stringify(chapters));
const rwCount = chapters.filter(c => c.body_rw).length;
console.log(`${chapters.length} chapters (${rwCount} in Kinyarwanda), ${corpus.length} chunks → public/data/`);
