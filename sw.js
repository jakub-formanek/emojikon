/* Emojikon – service worker
   Při každém vydání změnit VERSION, aby se obnovila mezipaměť aplikace.
   Fonty (Google Fonts i vlastní fonts/*.woff2) mají vlastní trvalou mezipaměť (FONTS), verze ji nemaže.
   Fonty emoji se ukládají až při prvním použití (nejsou v CORE, jsou velké), písmo rozhraní už při instalaci; při jejich změně zvýšit ?v= v CSS. */
const VERSION = 'emojikon-v22';
const FONTS = 'emojikon-fonts';
/* Písmo rozhraní je malé (≈ 33 kB) a potřebné hned – ukládá se už při instalaci (URL včetně ?v= jako v CSS). */
const UI_FONT = './fonts/SS3Web-VF.woff2?v=1';
const CORE = [
  './',
  './index.html',
  './manifest.json',
  './licence.html',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];

self.addEventListener('install', e => {
  e.waitUntil(Promise.all([
    caches.open(VERSION).then(c => c.addAll(CORE)),
    caches.open(FONTS).then(c => c.add(UI_FONT))
  ]).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== FONTS).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate') e.respondWith(networkFirst(req));
  else if (url.origin === location.origin && url.pathname.includes('/fonts/')) e.respondWith(cacheFirst(req, FONTS));
  else if (url.origin === location.origin) e.respondWith(staleWhileRevalidate(req, VERSION));
  else if (url.hostname === 'fonts.gstatic.com') e.respondWith(cacheFirst(req, FONTS));
  else if (url.hostname === 'fonts.googleapis.com') e.respondWith(staleWhileRevalidate(req, FONTS));
});

const storable = r => r && (r.ok || r.type === 'opaque');

/* Stránka: nejdřív síť (aby se aktualizace projevila hned), offline z mezipaměti. */
async function networkFirst(req) {
  const c = await caches.open(VERSION);
  try {
    const r = await fetch(req);
    if (r.ok) c.put('./index.html', r.clone());
    return r;
  } catch (_) {
    return (await c.match('./index.html')) || (await c.match('./')) || Response.error();
  }
}

/* Soubory fontů mají v URL verzi, nemění se: stačí je stáhnout jednou. */
async function cacheFirst(req, name) {
  const c = await caches.open(name);
  const hit = await c.match(req);
  if (hit) return hit;
  try {
    const r = await fetch(req);
    if (storable(r)) c.put(req, r.clone());
    return r;
  } catch (_) {
    return Response.error();
  }
}

/* Ikony, manifest, CSS fontů: hned z mezipaměti, na pozadí obnovit. */
async function staleWhileRevalidate(req, name) {
  const c = await caches.open(name);
  const hit = await c.match(req, {ignoreSearch: true});
  const net = fetch(req)
    .then(r => { if (storable(r)) c.put(req, r.clone()); return r; })
    .catch(() => hit || Response.error());
  return hit || net;
}
