// Deixa o app abrir sem internet. Mude a versão a cada publicação.
const V = 'meu-bolso-4';
const ARQ = ['./', 'index.html', 'estilo.css', 'app.js', 'calc.js', 'dados-iniciais.js', 'manifest.webmanifest', 'icons/icone-180.png', 'icons/icone-192.png', 'icons/icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k.startsWith('meu-bolso-')).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Com internet, busca a versão nova; sem internet, usa a guardada.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(k => k.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
