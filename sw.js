// Deixa o E se…? funcionar sem internet.
// Com conexão, a página vem sempre do site (e a cópia guardada é trocada). Sem conexão, ou se demorar demais, abre a cópia.
const CACHE = 'e-se-1', ARQ = ['./', 'manifest.webmanifest', 'apple-touch-icon.png', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQ.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('e-se-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const pagina = r.mode === 'navigate', chave = pagina ? './' : r;
  const rede = fetch(r).then(async res => { if (res.ok && !res.redirected && res.type === 'basic' && (pagina ? u.pathname === new URL('./', location).pathname : ARQ.includes(u.pathname.split('/').pop()))) await (await caches.open(CACHE)).put(chave, res.clone()); return res; });
  e.waitUntil(rede.catch(() => {}));
  const copia = () => caches.match(chave, { ignoreSearch: true });
  e.respondWith((async () => {
    const lenta = new Promise(f => setTimeout(f, 4000, 'lenta'));
    try { const x = await Promise.race([rede, lenta]); if (x !== 'lenta') return x; return (await copia()) || rede; }
    catch { return (await copia()) || Response.error(); }
  })());
});
