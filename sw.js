// Nossos Rolês: deixa o app instalável e abrindo mesmo com internet ruim.
// Guarda só a casca (página, ícones e bibliotecas). Nada do banco, das fotos ou do login passa por aqui.
const CACHE = 'roles-1';
const CASCA = ['./', 'manifest.json', 'icones/icone-192.png'];
const CDN = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CASCA)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('roles-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// a página vem sempre da internet, para pegar a versão nova. Se demorar ou falhar, usa a guardada
async function pagina() {
  const c = await caches.open(CACHE);
  const rede = fetch('./', { cache: 'no-cache' }).then(async r => {
    if (r.ok) await c.put('./', r.clone());
    return r;
  });
  const velha = await c.match('./');
  if (!velha) return rede;
  rede.catch(() => {});
  const espera = new Promise(ok => setTimeout(() => ok(velha), 5000));
  return Promise.race([rede.then(r => (r.ok ? r : velha), () => velha), espera]);
}
// bibliotecas e ícones: usa o guardado e atualiza por trás
async function guardado(e) {
  const c = await caches.open(CACHE), velho = await c.match(e.request);
  const rede = fetch(e.request).then(async r => {
    if (r.ok || r.type === 'opaque') await c.put(e.request, r.clone());
    return r;
  });
  if (!velho) return rede;
  e.waitUntil(rede.catch(() => {}));
  return velho;
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url), casa = new URL(self.registration.scope);
  if (u.origin === casa.origin) {
    if (e.request.mode === 'navigate' && (u.pathname === casa.pathname || u.pathname === casa.pathname + 'index.html')) e.respondWith(pagina());
    else if (u.pathname.startsWith(casa.pathname + 'icones/')) e.respondWith(guardado(e));
  } else if (CDN.includes(u.hostname)) e.respondWith(guardado(e));
});

// ---- avisos
self.addEventListener('push', e => {
  let a = {};
  try { a = e.data.json(); } catch (x) { /* sem corpo, mostra o padrão */ }
  e.waitUntil(self.registration.showNotification(a.titulo || 'Nossos Rolês', {
    body: a.corpo || '', tag: a.tag || 'roles', icon: 'icones/icone-192.png', badge: 'icones/aviso-96.png', data: { ir: a.ir || 'lista' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const { ir, demo } = e.notification.data || {}, tela = /^[a-z]{3,10}$/.test(ir || '') ? ir : 'lista';
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(js => {
    const j = js.find(c => new URL(c.url).searchParams.has('demo') === !!demo);
    if (j) { j.postMessage({ ir: tela }); return j.focus(); }
    return self.clients.openWindow('./?' + (demo ? 'demo&' : '') + 'ir=' + tela);
  }));
});
