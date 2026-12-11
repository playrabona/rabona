// عامل الخدمة: بيخلي اللعبة تشتغل أوفلاين بعد أول تحميل
const CACHE = 'rabona-v171';
// صفحة التحميل وصفحة الخصوصية بتتجاب من النت على طول، عشان أي تحديث فيها يبان من أول مرة
const FRESH = /\/(download|privacy)\.html$/;
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // screens folder: static store images, not app assets, never cached by the app
  if (url.origin === location.origin && /\/screens\//.test(url.pathname)) return;
  if (url.origin === location.origin && FRESH.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await fetch(req);
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      } catch (err) {
        const hit = await cache.match(req, { ignoreSearch: true });
        if (hit) return hit;
        throw err;
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    } catch (err) {
      const fb = await cache.match(req, { ignoreSearch: true });
      if (fb) return fb;
      throw err;
    }
  })());
});
