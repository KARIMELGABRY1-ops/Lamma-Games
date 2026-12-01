/* لمّة جيمز — service worker. ممنوع يلمس أي طلب أو API. */
const V = 'lg-v7-4';
const CORE = ['./', './index.html', './style.css', './app.js', './auth.js', './theme.js', './pwa.js','./extra.js','./staff.js','./invoice.js', './config.js', './products.json', './manifest.json', './assets/favicon.png', './assets/icon-192.png', './assets/icon-512.png', './assets/apple-touch-icon.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return;
  if (u.pathname.indexOf('/macros/') > -1) return;

  if (r.mode === 'navigate') {
    e.respondWith(
      fetch(r).then(res => {
        const c = res.clone();
        caches.open(V).then(x => x.put('./index.html', c)).catch(() => {});
        return res;
      }).catch(() => caches.match('./index.html').then(h => h || caches.match('./')))
    );
    return;
  }

  e.respondWith(
    caches.match(r).then(hit => {
      const net = fetch(r).then(res => {
        if (res && res.ok && res.type === 'basic') {
          const c = res.clone();
          caches.open(V).then(x => x.put(r, c)).catch(() => {});
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});

self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
