// عامل الخدمة: بيخلي اللعبة تشتغل أوفلاين، وبيجيب النسخة الجديدة على طول
const CACHE = 'rabona-v299';
// صفحات المفروض تتجاب طازة كل مرة: صفحة التحميل وصفحة الخصوصية ومجلد الصور
const BYPASS = [/\/download\.html$/, /\/privacy\.html$/, /\/screens\//];
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // ===== نمسح الكاشات القديمة: قبل كده الجهاز كان بيحتفظ بالنسخة القديمة والجديدة مع بعض =====
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
const isDoc = (req, url) => req.mode === 'navigate' || /\/$/.test(url.pathname) || /\/index\.html$/.test(url.pathname);
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (BYPASS.some(rx => rx.test(url.pathname))) return;   // سيبها للشبكة على طول
  // ===== صفحة اللعبة: من الشبكة الأول =====
  // كانت بتتجاب من الكاش الأول، فجهاز رجع للعبة كان بيلاقي النسخة القديمة لحد ما الكاش يتغير
  if (isDoc(req, url)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await fetch(req, { cache: 'no-store' });
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      } catch (err) {
        const hit = await cache.match(req, { ignoreSearch: true });
        if (hit) return hit;   // أوفلاين: بنرجع للنسخة المتخزنة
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
