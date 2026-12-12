// Mi Planner 2027: funciona sin internet una vez abierto, y recibe los avisos de las citas
importScripts('/sw-push.js');
const V = 'ella-planner-v12';
const BASE = ['/planner/', '/planner/planner.css?v=11', '/planner/planner.js?v=11', '/journal/llave.js?v=3',
  '/journal/Poppins-Regular.ttf', '/journal/Poppins-Medium.ttf', '/static/fonts/GreatVibes-Regular.woff2', '/static/fonts/Lora-Regular.woff2', '/static/fonts/Lora-SemiBold.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ella-planner') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (!(u.pathname.startsWith('/planner/') || u.pathname.startsWith('/static/fonts/') || u.pathname.startsWith('/journal/'))) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('/planner/'))));
});
