// Service Worker لتطبيق 1% Riddle Studio
// الشبكة أولاً (لتصلك آخر نسخة دائماً)، والنسخة المحفوظة عند انقطاع الإنترنت
const CACHE = 'riddle-studio-v5';
const FILES = ['./studio.html', './studio.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    // no-store: نتخطى ذاكرة المتصفح المؤقتة حتى تصل آخر نسخة فوراً بعد أي تحديث
    fetch(e.request, new URL(e.request.url).origin === location.origin ? { cache:'no-store' } : {}).then(res => {
      if (res.ok && new URL(e.request.url).origin === location.origin){
        const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
