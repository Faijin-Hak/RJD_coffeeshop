const CACHE = 'rjd-cafe-offline-v6';
const CORE = ['./', './index.html', './style.css', './script.js', './manifest.json'];
const IMAGES = [
  "./images/Amirecano.png",
  "./images/Tea.jpg",
  "./images/blue.png",
  "./images/cappuccino.png",
  "./images/caramel.png",
  "./images/cold1.png",
  "./images/cold10.png",
  "./images/cold11.png",
  "./images/cold12.png",
  "./images/cold13.png",
  "./images/cold14.png",
  "./images/cold2.png",
  "./images/cold3.png",
  "./images/cold4.png",
  "./images/cold5.png",
  "./images/cold6.png",
  "./images/cold8.png",
  "./images/cold9.png",
  "./images/green.jpg",
  "./images/latte.jpg",
  "./images/lemon.jpg",
  "./images/logo.png",
  "./images/mocha.jpg",
  "./images/nato.jpg",
  "./images/red.jpg",
  "./images/shop-logo.png",
  "./images/silde3.jpg",
  "./images/slide11.jpg",
  "./images/slide3.jpg",
  "./images/violate.jpg",
  "./images/white.jpg"
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE.map(url => new Request(url, {cache:'reload'})));
    await Promise.allSettled(IMAGES.map(url => cache.add(new Request(url, {cache:'reload'}))));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(k => k.startsWith('rjd-cafe-offline-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  // Save only photos that loaded successfully, including on the first visit.
  if (event.data?.type === 'SAVE_PHOTO') {
    const url = new URL(event.data.url, self.registration.scope);
    if (!url.href.startsWith(new URL('./images/', self.registration.scope).href)) return;
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE);
      if (!await cache.match(url.href)) await cache.add(url.href);
    })().catch(() => {}));
    return;
  }
  if (event.data !== 'CHECK_OFFLINE' || !event.ports[0]) return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(IMAGES.map(async url => { if (!(await cache.match(url))) await cache.add(url); }));
    const entries = await Promise.all([...CORE, ...IMAGES].map(url => cache.match(url)));
    event.ports[0].postMessage({ready: entries.every(Boolean)});
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(req);
      if (response.ok) await cache.put(req, response.clone());
      return response;
    } catch {
      return (await cache.match(req)) || (req.mode === 'navigate' ? await cache.match('./index.html') : null) || Response.error();
    }
  })());
});
