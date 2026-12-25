/* Liberty Path service worker: works offline, and on Android (installed app) checks the daily study reminder in the background. */
const CACHE = 'lp-v3';
const IMGS = 'lp-media';  // pictures and fonts, kept across app updates
const CORE = ['./', 'index.html', 'styles.css', 'app.js', 'data.js', 'content.js', 'images.js', 'audio.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE && x !== IMGS).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
// Own files: network first (updates land on the next open), cache when offline. Pictures and fonts: cache first.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const own = url.origin === location.origin;
  const media = (own && url.pathname.includes('/audio/')) || /fonts\.(googleapis|gstatic)\.com|(upload|thumb)\.wikimedia\.org/.test(url.host);
  if (media) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => { if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(IMGS).then((c) => c.put(e.request, cp)); } return res; })));
    return;
  }
  if (!own) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then((res) => {
    if (res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); }
    return res;
  }).catch(() => caches.match(e.request).then((r) => r || caches.match('index.html'))));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((l) => (l[0] ? l[0].focus() : self.clients.openWindow('./'))));
});

function readState() {
  return new Promise((resolve) => {
    const req = indexedDB.open('lp', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('kv');
    req.onerror = () => resolve(null);
    req.onsuccess = () => {
      try {
        const g = req.result.transaction('kv').objectStore('kv').get('state');
        g.onsuccess = () => resolve(g.result ? JSON.parse(g.result) : null);
        g.onerror = () => resolve(null);
      } catch { resolve(null); }
    };
  });
}
async function remind() {
  const S = await readState();
  if (!S || !S.settings || !S.settings.remindOn) return;
  const pad = (n) => String(n).padStart(2, '0'), d = new Date();
  const today = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const [h, m] = (S.settings.remindTime || '19:00').split(':');
  const at = new Date(); at.setHours(+h, +m, 0, 0);
  if (Date.now() < at.getTime() || (S.days[today] || 0) >= S.settings.goal) return;
  const shown = await self.registration.getNotifications({ tag: 'lp-daily' });
  if (shown.length) return;
  return self.registration.showNotification('Time to study 🇺🇸', { body: 'A few minutes today keeps your streak alive.', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'lp-daily' });
}
self.addEventListener('periodicsync', (e) => { if (e.tag === 'lp-remind') e.waitUntil(remind()); });
