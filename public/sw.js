// Offline support: the whole book (chapters + search index) and the app shell are cached,
// so reading and offline search work with no connection. API calls are never cached.
const VERSION = 'umwarimu-v1';
const SHELL = [
  '/', '/index.html', '/styles.css', '/app.js', '/i18n.js', '/manifest.webmanifest',
  '/shared/search.js', '/shared/glossary.js',
  '/data/chapters.json', '/data/corpus.json',
  '/vendor/katex.min.css', '/vendor/katex.min.js', '/vendor/auto-render.min.js', '/vendor/marked.min.js',
  '/vendor/fonts/KaTeX_Main-Regular.woff2', '/vendor/fonts/KaTeX_Math-Italic.woff2', '/vendor/fonts/KaTeX_Main-Bold.woff2',
  '/vendor/fonts/KaTeX_Size1-Regular.woff2', '/vendor/fonts/KaTeX_Size2-Regular.woff2', '/vendor/fonts/KaTeX_AMS-Regular.woff2',
  '/icons/icon.svg', '/icons/icon-192.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;

  // Vendor files and icons never change: cache first.
  if (url.pathname.startsWith('/vendor/') || url.pathname.startsWith('/icons/')) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return res;
    })));
    return;
  }

  // Everything else: network first (fresh content when online), cache when offline.
  const isNav = e.request.mode === 'navigate';
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(isNav ? '/index.html' : e.request, copy)); }
      return res;
    }).catch(() => caches.match(isNav ? '/index.html' : e.request).then(hit => hit || caches.match('/index.html')))
  );
});
