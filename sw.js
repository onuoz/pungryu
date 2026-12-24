// 풍류 offline cache
// the page itself is always fetched fresh when online; art and music come from the cache right away
// and are refreshed in the background, so new art shows up on the next visit
const V = 'pungryu-1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-192.png']).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const keep = (r, res) => { if (res && res.ok && res.status === 200) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || r.headers.has('range')) return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (r.mode === 'navigate' || /\/(index\.html)?$/.test(u.pathname)) {
    e.respondWith(fetch(r).then(res => keep(r, res)).catch(() => caches.match(r).then(m => m || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(r).then(m => {
    const net = fetch(r).then(res => keep(r, res)).catch(() => m);
    if (m) { e.waitUntil(net); return m; }
    return net;
  }));
});
