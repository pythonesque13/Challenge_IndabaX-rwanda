import { STR } from './i18n.js';
import { Index, isGrounded } from '/shared/search.js';

// ---------------- state ----------------
const S = {
  token: localStorage.getItem('token'),
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  lang: localStorage.getItem('lang') || 'en',
  chapters: null,
  index: null,
  thread: JSON.parse(sessionStorage.getItem('thread') || '[]'),
  unit: '',
  demo: false,
};
const t = k => STR[S.lang][k] ?? STR.en[k] ?? k;
const $ = (sel, el = document) => el.querySelector(sel);
const app = $('#app');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2600);
}

// ---------------- API ----------------
async function api(path, { method = 'GET', body } = {}) {
  const r = await fetch(path, {
    method,
    headers: { 'content-type': 'application/json', ...(S.token ? { authorization: `Bearer ${S.token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && S.token && path !== '/api/auth/login') { logout(); throw new Error(data.error || 'Session expired'); }
  if (!r.ok) { const e = new Error(data.error || t('errorGeneric')); e.status = r.status; throw e; }
  return data;
}

function setSession(token, user) {
  S.token = token; S.user = user;
  localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user));
}
function logout() {
  S.token = null; S.user = null; S.thread = [];
  localStorage.removeItem('token'); localStorage.removeItem('user'); sessionStorage.removeItem('thread');
  location.hash = '#/login'; render();
}

// ---------------- data (cached by the service worker for offline use) ----------------
async function chapters() {
  if (!S.chapters) S.chapters = await (await fetch('/data/chapters.json')).json();
  return S.chapters;
}
async function index() {
  if (!S.index) S.index = new Index(await (await fetch('/data/corpus.json')).json());
  return S.index;
}
const chapterOfPage = (chs, p) => chs.find(c => p >= c.pages[0] && p <= c.pages[1]);

// ---------------- markdown + math ----------------
function md(src, { trusted = false } = {}) {
  let text = String(src || '');
  if (!trusted) text = esc(text);
  const math = [];
  text = text.replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, (m) => { math.push(m); return `@@M${math.length - 1}@@`; });
  text = text.replace(/<!--\s*page:\s*(\d+)\s*-->/g, (_, p) => `\n\n<div class="page-marker" id="p-${p}">Page ${p}</div>\n\n`);
  let html = window.marked ? window.marked.parse(text, { gfm: true, breaks: !trusted }) : `<p>${text}</p>`;
  html = html.replace(/@@M(\d+)@@/g, (_, i) => (trusted ? math[i] : math[i]).replace(/&amp;/g, '&'));
  return html;
}
function renderMath(el) {
  if (window.renderMathInElement) {
    window.renderMathInElement(el, {
      delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
      throwOnError: false,
    });
  }
}
// Libraries load with defer; wait for them once.
const libsReady = new Promise(res => (document.readyState === 'complete' ? res() : window.addEventListener('load', res)));

// ---------------- chrome ----------------
const ICONS = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>',
  tutor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.5V14"/><path d="M12 17h.01"/></svg>',
  teacher: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/></svg>',
  admin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M19 8v6M22 11h-6"/></svg>',
  book: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
  bulb: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z"/></svg>',
  send: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/></svg>',
};

function navItems() {
  const items = [['#/', 'home', t('navHome')], ['#/tutor', 'tutor', t('navTutor')]];
  if (['teacher', 'admin'].includes(S.user?.role)) items.push(['#/teacher', 'teacher', t('navTeacher')]);
  if (S.user?.role === 'admin') items.push(['#/admin', 'admin', t('navAdmin')]);
  return items;
}

function chrome(route) {
  const logged = !!S.user;
  $('#topbar').hidden = !logged; $('#bottomnav').hidden = !logged;
  document.body.classList.toggle('auth', !logged);
  document.documentElement.lang = S.lang === 'rw' ? 'rw' : 'en';
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === S.lang)));
  if (!logged) return;
  const cur = '#/' + (route.split('/')[1] || '');
  const items = navItems();
  $('#topnav').innerHTML = items.map(([h, , l]) => `<a href="${h}" ${(h === cur || (h === '#/' && cur === '#/chapter')) ? 'aria-current="page"' : ''}>${l}</a>`).join('');
  $('#bottomnav').innerHTML = items.map(([h, i, l]) => `<a href="${h}" ${(h === cur || (h === '#/' && cur === '#/chapter')) ? 'aria-current="page"' : ''}>${ICONS[i]}<span>${l}</span></a>`).join('');
  $('#logout').title = t('signout');
  updateNet();
}
function updateNet() {
  const el = $('#net'); el.hidden = navigator.onLine; el.textContent = t('offline');
}
window.addEventListener('online', updateNet);
window.addEventListener('offline', updateNet);

document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
  S.lang = b.dataset.lang; localStorage.setItem('lang', S.lang); render();
}));
$('#logout').addEventListener('click', logout);

// ---------------- views ----------------
function viewLogin() {
  let mode = 'in';
  const draw = () => {
    app.innerHTML = `
    <div class="auth-wrap">
      <div class="auth-card card">
        <div class="row" style="justify-content:space-between">
          <div class="auth-logo"><img src="/icons/icon.svg" alt="" width="36" height="36"><span>Umwarimu <b>AI</b></span></div>
          <div class="lang" role="group" aria-label="Language">
            <button type="button" data-l="en" aria-pressed="${S.lang === 'en'}">EN</button>
            <button type="button" data-l="rw" aria-pressed="${S.lang === 'rw'}">RW</button>
          </div>
        </div>
        <p class="muted" style="margin:4px 0 0">${t('tagline')}</p>
        <div class="tabs" role="tablist">
          <button role="tab" data-m="in" aria-selected="${mode === 'in'}">${t('signin')}</button>
          <button role="tab" data-m="up" aria-selected="${mode === 'up'}">${t('signup')}</button>
        </div>
        <form class="grid" id="authf" novalidate>
          ${mode === 'up' ? `
            <label class="field">${t('name')}<input type="text" name="name" autocomplete="name" required></label>
            <label class="field">${t('school')}<input type="text" name="school" autocomplete="organization"></label>` : ''}
          <label class="field">${t('email')}<input type="email" name="email" autocomplete="username" required></label>
          <label class="field">${t('password')}<input type="password" name="password" autocomplete="${mode === 'in' ? 'current-password' : 'new-password'}" required minlength="8"></label>
          ${mode === 'up' ? `<label class="field">${t('classCode')}<input type="text" name="classCode" required></label>` : ''}
          <div class="error" id="err" hidden></div>
          <button class="btn" type="submit">${mode === 'in' ? t('signinBtn') : t('signupBtn')}</button>
        </form>
        ${S.demo && mode === 'in' ? `<div class="demo-box"><b>${t('demo')}</b><br>
          <button class="btn small secondary" data-demo="student@demo.rw">${t('demoStudent')}</button>
          <button class="btn small secondary" data-demo="teacher@demo.rw">${t('demoTeacher')}</button></div>` : ''}
      </div>
    </div>`;
    app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; draw(); });
    app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { S.lang = b.dataset.l; localStorage.setItem('lang', S.lang); draw(); });
    app.querySelectorAll('[data-demo]').forEach(b => b.onclick = () => {
      $('[name=email]').value = b.dataset.demo; $('[name=password]').value = 'Umwarimu2026'; $('#authf').requestSubmit();
    });
    $('#authf').onsubmit = async e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target));
      const btn = e.target.querySelector('button[type=submit]'); btn.disabled = true;
      try {
        const r = await api(mode === 'in' ? '/api/auth/login' : '/api/auth/register', { method: 'POST', body: f });
        setSession(r.token, r.user);
        location.hash = r.user.role === 'teacher' ? '#/teacher' : '#/';
        render();
      } catch (err) { const el = $('#err'); el.hidden = false; el.textContent = err.message; btn.disabled = false; }
    };
  };
  draw();
}

async function viewHome() {
  const chs = await chapters();
  const first = (S.user?.name || '').split(' ')[0];
  app.innerHTML = `
    <section class="hero">
      <h1>${t('hello')} ${esc(first)} 👋<br>${t('heroTitle')}</h1>
      <p>${t('heroText')}</p>
      <form class="ask-inline" id="quick">
        <input type="text" name="q" placeholder="${esc(t('askPlaceholder'))}" aria-label="${esc(t('ask'))}" autocomplete="off">
        <button class="btn yellow" type="submit">${t('ask')}</button>
      </form>
      <div class="chips">${t('examples').map(q => `<button class="chip" type="button">${esc(q)}</button>`).join('')}</div>
    </section>
    <h2 class="section-h">${t('units')}</h2>
    <div class="units">
      ${chs.map(c => `
        <a class="unit-card" href="#/chapter/${c.slug}">
          <div class="unit-num">${c.unit}</div>
          <div><h3>${esc(S.lang === 'rw' && c.title_rw ? c.title_rw : c.title)}</h3>
          <p>${S.lang === 'rw' ? esc(c.title) + ' · ' : ''}${t('pages')} ${c.pages[0]}–${c.pages[1]}</p></div>
        </a>`).join('')}
    </div>`;
  const go = q => { if (q.trim()) { sessionStorage.setItem('pending', q.trim()); location.hash = '#/tutor'; } };
  $('#quick').onsubmit = e => { e.preventDefault(); go(e.target.q.value); };
  app.querySelectorAll('.chip').forEach(c => c.onclick = () => go(c.textContent));
}

async function viewChapter(slug, page) {
  const chs = await chapters();
  const ch = chs.find(c => c.slug === slug);
  if (!ch) { location.hash = '#/'; return; }
  const view = sessionStorage.getItem('readLang') || S.lang;
  app.innerHTML = `
    <div class="reader-head">
      <a class="btn ghost" href="#/">← ${t('navHome')}</a>
      <span class="spacer"></span>
      <div class="lang" role="group" aria-label="Reading language">
        <button type="button" data-v="en" aria-pressed="${view === 'en'}">${t('english')}</button>
        <button type="button" data-v="rw" aria-pressed="${view === 'rw'}">${t('kinyarwanda')}</button>
      </div>
    </div>
    <article class="reader" id="reader"><div class="skeleton"></div><div class="skeleton" style="width:70%"></div><div class="skeleton"></div></article>
    <a class="btn fab" href="#/tutor" id="askunit">${ICONS.bulb} ${t('askAbout')}</a>`;
  app.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { sessionStorage.setItem('readLang', b.dataset.v); viewChapter(slug, page); });
  $('#askunit').onclick = () => { S.unit = String(ch.unit); };

  let body = ch.body, note = '';
  if (view === 'rw') {
    const cacheKey = `rw:${slug}`;
    body = ch.body_rw || localStorage.getItem(cacheKey);
    if (!body) {
      $('#reader').innerHTML = `<p class="muted">${t('translating')}</p><div class="skeleton"></div><div class="skeleton" style="width:80%"></div>`;
      try {
        body = (await api(`/api/chapter-rw?slug=${encodeURIComponent(slug)}`)).body;
        try { localStorage.setItem(cacheKey, body); } catch {}
      } catch (e) {
        body = ch.body; note = navigator.onLine ? e.message : t('rwUnavailable');
      }
    }
    if (body !== ch.body) note = t('mtNote');
  }
  await libsReady;
  const el = $('#reader');
  el.innerHTML = (note ? `<div class="mt-note">${esc(note)}</div>` : '') + md(body, { trusted: true });
  renderMath(el);
  if (page) {
    const m = document.getElementById(`p-${page}`);
    if (m) { m.scrollIntoView({ behavior: 'smooth', block: 'start' }); m.classList.add('flash'); }
  } else window.scrollTo(0, 0);
}

// ---------------- tutor ----------------
function saveThread() { sessionStorage.setItem('thread', JSON.stringify(S.thread.slice(-30))); }

function citeLinks(pages, chs) {
  return [...new Set(pages)].map(p => {
    const c = chapterOfPage(chs, p);
    return c ? `<a class="cite" href="#/chapter/${c.slug}/${p}">${ICONS.book} p. ${p} · ${esc(c.title)}</a>` : '';
  }).join('');
}

function botHtml(m, chs) {
  if (m.pending) return `<div class="msg-bot"><div class="typing" aria-label="…"><i></i><i></i><i></i></div></div>`;
  if (m.error) return `<div class="msg-bot notfound"><p>${esc(m.error)}</p></div>`;
  if (m.offline) {
    return `<div class="msg-bot">
      <div class="label"><span class="badge yellow">${t('offline')}</span></div>
      <p>${m.passages.length ? t('offlineMode') : t('offlineNone')}</p>
      ${m.passages.map(p => `<div class="offline-passage">${md(p.text.slice(0, 600) + (p.text.length > 600 ? '…' : ''))}</div>`).join('')}
      <div class="cites">${citeLinks(m.passages.map(p => p.page), chs)}</div></div>`;
  }
  const r = m.r;
  if (r.blocked) return `<div class="msg-bot notfound"><div class="label"><span class="badge red">${t('blocked')}</span></div><p>${esc(r.explanation)}</p></div>`;
  if (!r.in_book) return `<div class="msg-bot notfound"><div class="label"><span class="badge yellow">${t('notInBook')}</span></div>${md(r.explanation || r.hint)}</div>`;
  const showExp = m.revealed || !r.hint || !!r.mistake_feedback;
  return `<div class="msg-bot">
    ${r.mistake_feedback ? `<div class="mistake"><div class="label">✎ ${t('mistake')}</div>${md(r.mistake_feedback)}</div>` : ''}
    ${r.hint ? `<div class="hint"><div class="label">${ICONS.bulb} ${t('hint')}</div>${md(r.hint)}</div>` : ''}
    ${showExp ? `<div class="explain"><div class="label">${t('explanation')}</div>${md(r.explanation)}</div>
      ${r.check_question ? `<div class="check"><div class="label">✓ ${t('check')}</div>${md(r.check_question)}</div>` : ''}`
    : `<button class="btn secondary small" data-reveal="${m.id}">${t('showExplanation')}</button>`}
    <div class="cites">${citeLinks(r.pages, chs)}</div>
    ${['teacher', 'admin'].includes(S.user?.role) ? `<div class="meta"><span>${esc(r.model || '')}</span><span>${(r.latencyMs / 1000).toFixed(1)} s</span><span>$${(r.usage?.costUsd || 0).toFixed(5)}</span>${(r.flags || []).map(f => `<span class="badge">${esc(f)}</span>`).join('')}</div>` : ''}
  </div>`;
}

async function viewTutor() {
  const chs = await chapters();
  await libsReady;
  app.innerHTML = `
    <div class="tutor">
      <div class="tutor-scope">
        <label class="muted" for="unit">${t('scope')}</label>
        <select id="unit"><option value="">${t('allUnits')}</option>${chs.map(c => `<option value="${c.unit}" ${S.unit == c.unit ? 'selected' : ''}>${c.unit}. ${esc(S.lang === 'rw' && c.title_rw ? c.title_rw : c.title)}</option>`).join('')}</select>
        ${['teacher', 'admin'].includes(S.user?.role) ? `<select id="provider" title="Model"><option value="openai">OpenAI (cloud)</option><option value="openai:gpt-5-mini">GPT-5 mini</option><option value="gemini">Gemini (cloud)</option><option value="ollama">Ollama (local)</option></select>` : ''}
        <span class="spacer"></span>
        ${S.thread.length ? `<button class="btn ghost small" id="clear">↺</button>` : ''}
      </div>
      <div class="thread" id="thread" aria-live="polite"></div>
      <div class="composer">
        <form class="composer-box" id="composer">
          <textarea name="q" rows="1" placeholder="${esc(t('composerPh'))}" aria-label="${esc(t('composerPh'))}"></textarea>
          <textarea name="attempt" rows="2" placeholder="${esc(t('attemptPh'))}" hidden></textarea>
          <div class="composer-tools">
            <button type="button" class="btn ghost small" id="att">＋ ${t('addAttempt')}</button>
            <span class="spacer"></span>
            <button class="btn small" type="submit" aria-label="${esc(t('send'))}">${ICONS.send}</button>
          </div>
        </form>
      </div>
    </div>`;
  const thread = $('#thread');
  const draw = () => {
    if (!S.thread.length) {
      thread.innerHTML = `<div class="empty-state"><p>${t('emptyTutor')}</p><div class="chips" style="justify-content:center">${t('examples').map(q => `<button class="chip" type="button">${esc(q)}</button>`).join('')}</div></div>`;
      thread.querySelectorAll('.chip').forEach(c => c.onclick = () => send(c.textContent, ''));
      return;
    }
    thread.innerHTML = S.thread.map(m => m.role === 'user'
      ? `<div class="msg-user">${esc(m.text)}${m.attempt ? `<span class="attempt">✎ ${esc(m.attempt)}</span>` : ''}</div>`
      : botHtml(m, chs)).join('');
    renderMath(thread);
    thread.querySelectorAll('[data-reveal]').forEach(b => b.onclick = () => {
      const m = S.thread.find(x => x.id === b.dataset.reveal); m.revealed = true; saveThread(); draw();
    });
  };
  const scrollEnd = () => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });

  async function send(q, attempt) {
    if (!q.trim()) return;
    const unit = $('#unit').value;
    const history = S.thread.filter(m => m.role === 'user' || m.r).slice(-4).map(m => ({ role: m.role === 'user' ? 'user' : 'tutor', text: m.role === 'user' ? m.text : (m.r.explanation || m.r.hint) }));
    S.thread.push({ role: 'user', text: q, attempt });
    const bot = { role: 'bot', id: Math.random().toString(36).slice(2), pending: true };
    S.thread.push(bot); draw(); scrollEnd();
    try {
      if (!navigator.onLine) throw Object.assign(new Error('offline'), { offline: true });
      bot.r = await api('/api/ask', { method: 'POST', body: { question: q, attempt, lang: S.lang, unit, history, provider: $('#provider')?.value } });
    } catch (e) {
      if (e.offline || e instanceof TypeError || e.status === 500 || e.status === 502 || e.status === 503) {
        const ix = await index();
        const found = ix.search(q, { k: 2, unit: unit ? Number(unit) : null });
        bot.offline = true;
        bot.passages = isGrounded(found, { lenient: S.lang === 'rw' }) ? found.results.map(r => r.chunk) : [];
      } else bot.error = e.message;
    }
    bot.pending = false; saveThread(); draw(); scrollEnd();
  }

  const form = $('#composer');
  const ta = form.q;
  ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 160) + 'px'; });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  $('#att').onclick = () => { form.attempt.hidden = !form.attempt.hidden; if (!form.attempt.hidden) form.attempt.focus(); };
  form.onsubmit = e => {
    e.preventDefault();
    const q = ta.value, a = form.attempt.hidden ? '' : form.attempt.value;
    ta.value = ''; form.attempt.value = ''; form.attempt.hidden = true; ta.style.height = 'auto';
    send(q, a);
  };
  $('#unit').onchange = e => { S.unit = e.target.value; };
  $('#clear') && ($('#clear').onclick = () => { S.thread = []; saveThread(); viewTutor(); });
  draw();
  const pending = sessionStorage.getItem('pending');
  if (pending) { sessionStorage.removeItem('pending'); send(pending, ''); } else if (S.thread.length) scrollEnd();
}

// ---------------- teacher ----------------
const SAFETY = ['self_harm', 'violence', 'sexual', 'drugs', 'illegal', 'bias'];
const ALERTS = ['injection', 'cheating', 'pii', ...SAFETY];
const pct = x => `${Math.round((x || 0) * 100)}%`;

async function viewTeacher() {
  app.innerHTML = `<h1 class="page-title">${t('teacherTitle')}</h1><p class="sub">${t('teacherSub')}</p><div id="stats"><div class="skeleton"></div><div class="skeleton"></div></div>
    <h2 class="section-h">${t('evalTitle')}</h2><p class="sub">${t('evalSub')}</p>
    <div class="card" id="agree"></div><div class="grid" id="items" style="margin-top:12px"></div>`;
  const [s, items, ag] = await Promise.all([api('/api/teacher/stats'), api('/api/teacher/review-items'), api('/api/teacher/agreement')]);
  const max = Math.max(1, ...s.byUnit.map(u => u.count));
  $('#stats').innerHTML = `
    <div class="tiles">
      <div class="tile"><div class="v">${s.total}</div><div class="k">${t('questions')}</div></div>
      <div class="tile"><div class="v">${s.learners}</div><div class="k">${t('learners')}</div></div>
      <div class="tile"><div class="v">${pct(s.inBookRate)}</div><div class="k">${t('inBook')}</div></div>
      <div class="tile"><div class="v">${pct(s.kinyarwandaRate)}</div><div class="k">${t('rwShare')}</div></div>
      <div class="tile"><div class="v">${(s.latencyP50 / 1000).toFixed(1)} s</div><div class="k">${t('latency')}</div></div>
      <div class="tile"><div class="v">${s.flagged}</div><div class="k">${t('flagged')}</div></div>
    </div>
    <h2 class="section-h">${t('byUnit')}</h2>
    <div class="card bars">${s.byUnit.map(u => `<div class="bar-row"><span>${u.unit}. ${esc(u.title)}</span><div class="track"><div class="fill" style="width:${(u.count / max) * 100}%"></div></div><span class="n">${u.count}</span></div>`).join('')}</div>
    <h2 class="section-h">${t('recent')}</h2>
    <div class="card table-wrap"><table class="data"><thead><tr><th>${t('questions')}</th><th></th><th>p.</th></tr></thead><tbody>
      ${s.recent.map(r => `<tr><td>${esc(r.q)}</td><td>${r.in_book ? '<span class="badge green">✓</span>' : (r.flags || []).some(f => SAFETY.includes(f)) ? '' : `<span class="badge yellow">${t('notInBook')}</span>`} <span class="badge">${r.lang}</span>${(r.flags || []).filter(f => ALERTS.includes(f)).map(f => ` <span class="badge red">${f}</span>`).join('')}</td><td>${(r.pages || []).join(', ')}</td></tr>`).join('') || `<tr><td colspan="3" class="muted">—</td></tr>`}
    </tbody></table></div>`;
  drawAgreement(ag);
  drawItems(items.items);
}

function drawAgreement(ag) {
  const el = $('#agree');
  if (!ag.cohen) { el.innerHTML = `<b>${t('agreement')}</b><p class="muted" style="margin:6px 0 0">${t('kappaNeed')} (${ag.itemsRated} / ${ag.raters.length})</p>`; return; }
  const c = ag.cohen;
  el.innerHTML = `<b>${t('agreement')}</b> <span class="muted">· ${esc(c.raters.join(' & '))} · ${c.verdict.n} items</span>
    <div class="tiles" style="margin-top:10px">
      <div class="tile"><div class="kappa">${c.verdict.kappa.toFixed(2)}</div><div class="k">Cohen κ (${t('verdict')}) · ${c.verdict.label}</div></div>
      <div class="tile"><div class="kappa">${pct(c.verdict.observed)}</div><div class="k">% agreement</div></div>
      <div class="tile"><div class="kappa">${c.scoreBand.kappa.toFixed(2)}</div><div class="k">Cohen κ (score band) · ${c.scoreBand.label}</div></div>
      ${ag.fleiss ? `<div class="tile"><div class="kappa">${ag.fleiss.kappa.toFixed(2)}</div><div class="k">Fleiss κ (${ag.fleiss.raters} raters)</div></div>` : ''}
      <div class="tile"><div class="kappa">${pct(ag.acceptableRate)}</div><div class="k">${t('acceptable')}</div></div>
    </div>`;
}

function drawItems(items) {
  const crit = ['accuracy', 'grounding', 'pedagogy', 'language'];
  $('#items').innerHTML = items.map((it, i) => {
    const r = it.myRating || {};
    return `<form class="card review-item" data-id="${esc(it.id)}">
      <div class="row"><span class="badge blue">#${i + 1}</span><span class="badge">${esc(it.lang || 'en')}</span>${it.model ? `<span class="badge">${esc(it.model)}</span>` : ''}${r.verdict ? `<span class="badge green">${t('saved')}</span>` : ''}</div>
      <div class="q">${esc(it.question)}</div>
      <div class="a">${it.hint ? `<p><b>${t('hint')}:</b> ${md(it.hint)}</p>` : ''}${md(it.answer)}${it.pages?.length ? `<p class="muted">p. ${it.pages.join(', ')}</p>` : ''}</div>
      <div class="scores">${crit.map(k => `<div><div class="muted" style="font-size:13px">${t(k)}</div><div class="seg" data-k="${k}">${[0, 1, 2].map(v => `<button type="button" data-v="${v}" aria-pressed="${r[k] === v}">${v}</button>`).join('')}</div></div>`).join('')}</div>
      <div class="row">
        <select name="verdict" style="width:auto"><option value="">${t('verdict')}…</option>
          <option value="acceptable" ${r.verdict === 'acceptable' ? 'selected' : ''}>${t('acceptable')}</option>
          <option value="needs_fix" ${r.verdict === 'needs_fix' ? 'selected' : ''}>${t('needsFix')}</option>
          <option value="unsafe" ${r.verdict === 'unsafe' ? 'selected' : ''}>${t('unsafe')}</option></select>
        <input type="text" name="comment" placeholder="${esc(t('comment'))}" value="${esc(r.comment || '')}" style="flex:1;min-width:160px">
        <button class="btn small" type="submit">${t('save')}</button>
      </div></form>`;
  }).join('');
  $('#items').querySelectorAll('.seg button').forEach(b => b.onclick = () => {
    b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  });
  renderMath($('#items'));
  $('#items').querySelectorAll('form').forEach(f => f.onsubmit = async e => {
    e.preventDefault();
    const body = { item: f.dataset.id, verdict: f.verdict.value, comment: f.comment.value };
    for (const k of crit) body[k] = Number(f.querySelector(`[data-k=${k}] [aria-pressed=true]`)?.dataset.v ?? 0);
    try { await api('/api/teacher/rate', { method: 'POST', body }); toast(t('saved')); drawAgreement(await api('/api/teacher/agreement')); }
    catch (err) { toast(err.message); }
  });
}

// ---------------- admin ----------------
async function viewAdmin() {
  app.innerHTML = `<h1 class="page-title">${t('adminTitle')}</h1>
    <div class="card" id="status"><div class="skeleton"></div></div>
    <h2 class="section-h">${t('addUser')}</h2>
    <form class="card grid" id="newuser" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">
      <input type="text" name="name" placeholder="${t('name')}" required>
      <input type="email" name="email" placeholder="${t('email')}" required>
      <input type="password" name="password" placeholder="${t('password')} (8+, a-z, 0-9)" required>
      <select name="role"><option value="student">student</option><option value="teacher">teacher</option><option value="admin">admin</option></select>
      <input type="text" name="school" placeholder="${t('school')}">
      <button class="btn" type="submit">${t('create')}</button>
    </form>
    <h2 class="section-h">${t('users')}</h2><div class="card table-wrap" id="users"></div>`;
  const loadStatus = async () => {
    const s = await api('/api/admin/status');
    const p = s.providers;
    $('#status').innerHTML = `<b>${t('status')}</b><div class="row" style="margin-top:8px">
      <span class="badge ${p.openai.configured ? 'green' : 'red'}">OpenAI ${p.openai.configured ? '✓' : '✗'} · ${esc(p.openai.model)}</span>
      <span class="badge ${p.gemini.configured ? 'green' : 'red'}">Gemini ${p.gemini.configured ? '✓' : '✗'} · ${esc(p.gemini.model)}</span>
      <span class="badge ${p.ollama.up ? 'green' : 'yellow'}">Ollama ${p.ollama.up ? '✓' : 'off'} · ${esc(p.ollama.model)}</span>
      <span class="badge">default: ${esc(s.defaultProvider)}</span><span class="badge">class code: ${esc(s.classCode)}</span>
      <span class="badge">${s.users} users</span><span class="badge">${s.questions} questions</span><span class="badge">$${s.costUsd.toFixed(4)}</span><span class="badge">${esc(s.node)}</span></div>`;
  };
  const loadUsers = async () => {
    const { users } = await api('/api/admin/users');
    $('#users').innerHTML = `<table class="data"><thead><tr><th>${t('name')}</th><th>${t('email')}</th><th>${t('role')}</th><th></th></tr></thead><tbody>
      ${users.map(u => `<tr><td>${esc(u.name)}<div class="muted" style="font-size:12px">${esc(u.school)}</div></td><td>${esc(u.email)}</td>
        <td><select data-role="${u.id}" style="width:auto;min-height:34px;padding:4px 8px">${['student', 'teacher', 'admin'].map(r => `<option ${r === u.role ? 'selected' : ''}>${r}</option>`).join('')}</select></td>
        <td><button class="btn small ${u.disabled ? '' : 'secondary'}" data-toggle="${u.id}" data-d="${u.disabled ? 0 : 1}">${u.disabled ? t('enable') : t('disable')}</button></td></tr>`).join('')}
    </tbody></table>`;
    $('#users').querySelectorAll('[data-role]').forEach(s => s.onchange = async () => { try { await api('/api/admin/users', { method: 'PATCH', body: { id: s.dataset.role, role: s.value } }); toast(t('saved')); } catch (e) { toast(e.message); loadUsers(); } });
    $('#users').querySelectorAll('[data-toggle]').forEach(b => b.onclick = async () => { try { await api('/api/admin/users', { method: 'PATCH', body: { id: b.dataset.toggle, disabled: b.dataset.d === '1' } }); loadUsers(); } catch (e) { toast(e.message); } });
  };
  $('#newuser').onsubmit = async e => {
    e.preventDefault();
    try { await api('/api/admin/users', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) }); e.target.reset(); toast(t('saved')); loadUsers(); }
    catch (err) { toast(err.message); }
  };
  await Promise.all([loadStatus(), loadUsers()]);
}

// ---------------- router ----------------
async function render() {
  const route = location.hash.slice(1) || '/';
  const parts = route.split('/').filter(Boolean);
  if (!S.user && parts[0] !== 'login') { location.hash = '#/login'; }
  const r = S.user ? (parts[0] || '') : 'login';
  chrome('/' + (parts[0] || ''));
  try {
    if (r === 'login') { if (S.user) { location.hash = '#/'; return; } return viewLogin(); }
    if (r === 'chapter') return await viewChapter(parts[1], parts[2]);
    if (r === 'tutor') return await viewTutor();
    if (r === 'teacher' && ['teacher', 'admin'].includes(S.user.role)) return await viewTeacher();
    if (r === 'admin' && S.user.role === 'admin') return await viewAdmin();
    return await viewHome();
  } catch (e) {
    app.innerHTML = `<div class="card error">${esc(e.message)}</div>`;
  }
}
window.addEventListener('hashchange', () => { render(); $('#app').focus({ preventScroll: true }); });

// ---------------- boot ----------------
(async () => {
  try { S.demo = !!(await (await fetch('/api/health')).json()).demo; } catch {}
  if (S.token && navigator.onLine) {
    try { S.user = (await api('/api/me')).user; localStorage.setItem('user', JSON.stringify(S.user)); } catch {}
  }
  render();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
})();
