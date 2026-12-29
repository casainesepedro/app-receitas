/* Faz a aplicação abrir sem internet. Com internet vai sempre buscar a versão mais recente.
   Só mexe nas caches com o seu prefixo: outras páginas do mesmo utilizador partilham o endereço github.io. */
const PREFIXO = 'receitas-bolos-', CACHE = PREFIXO + '10';
importScripts('fotos.js');
const FICHEIROS = ['./', 'index.html', 'app.css', 'maquinas.js', 'ingredientes.js', 'dados.js', 'colecao.js', 'fotos.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', ...Object.keys(self.FOTOS).map(k => 'fotos/' + k.slice(4) + '.jpg')];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHEIROS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(l => Promise.all(l.filter(n => n.startsWith(PREFIXO) && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const r = await fetch(e.request, { cache: 'no-cache' });
      if (r.ok && !new URL(e.request.url).search) await c.put(e.request, r.clone());
      return r;
    } catch (erro) {
      const g = await c.match(e.request, { ignoreSearch: true });
      if (g) return g;
      throw erro;
    }
  })());
});
