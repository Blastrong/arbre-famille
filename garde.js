'use strict';
const COQUILLE = 'coquille-422af2a0253e', COFFRE = 'coffre';
const FICHIERS = ['./', 'style.css', 'donnees.js', 'liens.js', 'coffre.js', 'application.js', 'manifeste.json', 'icone-192.png', 'polices/fira-400.woff2', 'polices/fira-700.woff2', 'polices/young-serif.woff2'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(COQUILLE).then(c => Promise.all(FICHIERS.map(f => fetch(new Request(f, {cache: 'reload'})).then(r => { if (!r.ok) throw new Error(f); return c.put(f, r); })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== COQUILLE && k !== COFFRE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\.bin$/.test(u.pathname)) {
    e.respondWith(caches.open(COFFRE).then(c => c.match(e.request).then(g => g || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
  } else if (/version\.json$/.test(u.pathname)) {
    e.respondWith(fetch(e.request, {cache: 'no-store'}).then(r => { const k = r.clone(); if (r.ok) caches.open(COFFRE).then(c => c.put(u.pathname, k)); return r; }, x => { if (u.search) throw x; return caches.match(u.pathname).then(g => { if (!g) throw x; return g; }); }));
  } else {
    e.respondWith(caches.open(COQUILLE).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, {ignoreSearch: true})).then(g => g || fetch(e.request)));
  }
});
