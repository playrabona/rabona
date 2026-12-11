// عامل الخدمة: بيخلي اللعبة تشتغل أوفلاين بعد أول تحميل
const CACHE = 'rabona-v220';
// صفحات المفروض تتجاب طازة كل مرة: صفحة التحميل وصفحة الخصوصية ومجلد الصور
// (لو اتخزنت، أي تعديل فيها يفضل قديم عند اللاعب اللي رجع تاني)
const BYPASS = [/\/download\.html$/, /\/privacy\.html$/, /\/screens\//];
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (BYPASS.some(rx => rx.test(url.pathname))) return;   // سيبها للشبكة على طول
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
