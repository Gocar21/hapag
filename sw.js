// Hapag service worker: keeps the planner working with weak or no signal,
// for example at the palengke. Every request goes to the network first, so
// people always get the latest version when online; the saved copy is used
// only when the network fails.

const CACHE = 'hapag-v8';
const CORE = [
  '/',
  '/login',
  '/credits',
  '/css/styles.css',
  '/js/app.js',
  '/js/auth.js',
  '/js/config.js',
  '/js/data.js',
  '/js/export.js',
  '/js/format.js',
  '/js/login.js',
  '/js/photos.js',
  '/js/planner.js',
  '/favicon.svg',
  '/manifest.webmanifest',
  '/img/hero.jpg',
  '/icons/icon-192.png',
];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&display=swap';
// Small plate photos for the week view (about 6 KB each).
const THUMBS = [
  '/img/dishes/sq/chicken-adobo.jpg',
  '/img/dishes/sq/pork-adobo.jpg',
  '/img/dishes/sq/adobong-kangkong.jpg',
  '/img/dishes/sq/sinigang-na-baboy.jpg',
  '/img/dishes/sq/sinigang-na-hipon.jpg',
  '/img/dishes/sq/tinola.jpg',
  '/img/dishes/sq/nilagang-baka.jpg',
  '/img/dishes/sq/bulalo.jpg',
  '/img/dishes/sq/kare-kare.jpg',
  '/img/dishes/sq/bistek-tagalog.jpg',
  '/img/dishes/sq/pork-menudo.jpg',
  '/img/dishes/sq/chicken-afritada.jpg',
  '/img/dishes/sq/beef-kaldereta.jpg',
  '/img/dishes/sq/pinakbet.jpg',
  '/img/dishes/sq/laing.jpg',
  '/img/dishes/sq/ginataang-kalabasa.jpg',
  '/img/dishes/sq/ginisang-monggo.jpg',
  '/img/dishes/sq/tortang-talong.jpg',
  '/img/dishes/sq/lumpiang-shanghai.jpg',
  '/img/dishes/sq/pancit-bihon.jpg',
  '/img/dishes/sq/pancit-canton.jpg',
  '/img/dishes/sq/arroz-caldo.jpg',
  '/img/dishes/sq/champorado.jpg',
  '/img/dishes/sq/tapsilog.jpg',
  '/img/dishes/sq/longsilog.jpg',
  '/img/dishes/sq/tocilog.jpg',
  '/img/dishes/sq/daing-na-bangus.jpg',
  '/img/dishes/sq/chicken-inasal.jpg',
  '/img/dishes/sq/sisig.jpg',
  '/img/dishes/sq/lechon-kawali.jpg',
  '/img/dishes/sq/sopas.jpg',
  '/img/dishes/sq/tokwat-baboy.jpg',
  '/img/dishes/sq/bicol-express.jpg',
  '/img/dishes/sq/chopsuey.jpg',
  '/img/dishes/sq/filipino-spaghetti.jpg',
  '/img/dishes/sq/pork-bbq.jpg',
  '/img/dishes/sq/ginisang-ampalaya.jpg',
  '/img/dishes/sq/chicken-curry.jpg',
  '/img/dishes/sq/pork-giniling.jpg',
  '/img/dishes/sq/misua-patola.jpg',
  '/img/dishes/sq/ginataang-manok.jpg',
  '/img/dishes/sq/dinengdeng.jpg',
  '/img/dishes/sq/sinangag-itlog.jpg',
  '/img/dishes/sq/fried-chicken.jpg',
  '/img/dishes/sq/fried-rice.jpg',
  '/img/dishes/sq/mapo-tofu.jpg',
  '/img/dishes/sq/beef-broccoli.jpg',
  '/img/dishes/sq/carbonara.jpg',
  '/img/dishes/sq/pancakes.jpg',
  '/img/dishes/sq/shakshuka.jpg',
  '/img/dishes/sq/omelette.jpg',
  '/img/dishes/sq/pork-chops.jpg'
];

// Never let one slow download hold up installation.
const withTimeout = (promise, ms = 20000) => Promise.race([promise, new Promise((resolve) => setTimeout(resolve, ms))]);
const save = (cache, url) => withTimeout(cache.add(url).catch(() => undefined));

// Save the Archivo stylesheet and the font files it points to.
async function cacheFonts(cache) {
  try {
    const res = await withTimeout(fetch(FONT_CSS));
    if (!res || !res.ok) return;
    const css = await res.clone().text();
    await cache.put(FONT_CSS, res);
    const files = [...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map((m) => m[1]);
    await Promise.all(files.map((url) => save(cache, url)));
  } catch {
    // Fonts are a nice-to-have offline; the system font is the fallback.
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all([
        ...[...CORE, ...THUMBS].map((url) => save(cache, url)),
        withTimeout(cacheFonts(cache), 30000),
      ]))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  if (!sameOrigin && !FONT_HOSTS.includes(url.hostname)) return; // e.g. Google sign-in: never cached

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => undefined);
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(req, { ignoreSearch: req.mode === 'navigate' });
        if (hit) return hit;
        if (req.mode === 'navigate') {
          const page = url.pathname.startsWith('/login') ? '/login' : '/';
          const fallback = await caches.match(page);
          if (fallback) return fallback;
        }
        return Response.error();
      }),
  );
});
