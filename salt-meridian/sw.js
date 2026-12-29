// Pages come fresh from the site. Scripts carry a version in their address, and music and pictures rarely change, so those are
// downloaded once and kept. Solo play works without a connection.
const A = 'salt-assets-e237ffe1', C = 'salt-meridian-3';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('salt-') && k !== A && k !== C).map(k => caches.delete(k)))).then(() => clients.claim())));
const keep = async (name, q, r) => { const c = await caches.open(name), u = new URL(q.url); if (u.searchParams.has('v')) for (const k of await c.keys()) if (new URL(k.url).pathname === u.pathname && k.url !== q.url) await c.delete(k); await c.put(q, r); };
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || q.headers.has('range')) return;
  const big = /\/(music|art)\//.test(u.pathname), fixed = big || u.searchParams.has('v');
  if (fixed) e.respondWith(caches.open(big ? A : C).then(c => c.match(q)).then(h => h || fetch(q).then(r => { if (r.status === 200) e.waitUntil(keep(big ? A : C, q, r.clone())); return r; }).catch(() => caches.match(q, { ignoreSearch: true }))));
  else e.respondWith(fetch(q, { cache: 'no-cache' }).then(r => { if (r.status === 200) e.waitUntil(keep(C, q, r.clone())); return r; }).catch(() => caches.match(q, { ignoreSearch: true })));
});
