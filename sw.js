/* Driv – service worker: appen virker uten nett. Bytt VERSION når filene endres. */
const VERSION = 'driv-v15';
const CORE = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css', 'icons/icon.svg', 'icons/icon-192.png', 'icons/apple-touch-icon.png',
  'js/data-ovelser.js', 'js/data-hjem.js', 'js/data-belonning.js', 'js/data-lop.js', 'js/data-tips.js', 'js/data-sesong.js', 'js/handle.js', 'js/mikro.js', 'js/sesong.js', 'js/ukesum.js', 'js/editors.js', 'js/igang.js', 'js/icons.js', 'js/avatar.js', 'js/figure.js', 'js/store.js',
  'js/engine.js', 'js/scene.js', 'js/ui.js', 'js/app.js', 'js/view-idag.js', 'js/player.js', 'js/view-trening.js',
  'js/view-hjem.js', 'js/view-fremgang.js', 'js/onb.js',
];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Skrifttyper: hurtigbuffer først
  if (url.host.includes('fonts.googleapis.com') || url.host.includes('fonts.gstatic.com')) {
    e.respondWith(caches.open(VERSION + '-fonts').then(async c => { const hit = await c.match(req); if (hit) return hit; const res = await fetch(req); if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }));
    return;
  }
  if (url.origin !== location.origin) return;
  // Egne filer: nettverk først, hurtigbuffer som reserve (alltid ferskest mulig)
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; }).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
});
