// Mi Diario 2027: funciona sin internet una vez abierto
const V = 'ella-diario-v54';
const BASE = ['/diario/', '/journal/journal.css?v=23', '/diario/diario.css?v=2', '/diario/fluir.js?v=1', '/journal/mesa.js?v=4', '/journal/texto.js?v=1', '/diario/diario.js?v=32', '/diario/bucaro.js?v=1', '/journal/paginas.js?v=1', '/journal/datos.js?v=1', '/journal/llave.js?v=5', '/journal/candado-libro.js?v=2', '/candado.js?v=4', '/static/marcos.js?v=3', '/journal/stickers.js?v=1', '/static/fondos.js?v=3', '/static/mis-stickers.js?v=4', '/journal/deco.js?v=2',
  '/journal/Poppins-Regular.ttf', '/journal/Poppins-Medium.ttf', '/static/fonts/GreatVibes-Regular.woff2', '/static/fonts/Lora-Regular.woff2',
  '/static/fonts/Lora-Italic.woff2', '/static/fonts/Lora-SemiBold.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ella-diario') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (!(u.pathname.startsWith('/diario/') || u.pathname.startsWith('/journal/') || u.pathname.startsWith('/static/fonts/') || u.pathname.startsWith('/static/images/papeleria/'))) return;
  // primero la red (para ver cambios), y si no hay internet, lo guardado
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: false }).then(r => r || caches.match('/diario/'))));
});
