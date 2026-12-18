// Offline support. The site's own files are fetched fresh when online and served from the cache when offline;
// fonts and the Firebase sign-in scripts are cached the first time they load.
// Bump VERSION whenever you upload changed files so installed phones refresh their cache.
const VERSION = 'v4';
const CORE = ['./', './index.html', './firebase-config.js', './logo.png', './icon-192.png', './icon-512.png', './manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const own = url.origin === location.origin;
  const lib = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) ||
              (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/'));
  if (own) {
    // Network first, so edits (and the Firebase config) arrive at once; cache as the offline fallback.
    const key = req.mode === 'navigate' ? './index.html' : req;
    e.respondWith(
      fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(key, c)); } return r; })
        .catch(() => caches.match(key))
    );
  } else if (lib) {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(r => {
        if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); }
        return r;
      }))
    );
  }
  // Everything else (Firebase sign-in and database calls) goes straight to the network.
});

// Tapping a reminder opens (or focuses) the app.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => {
    for (const c of list) if ('focus' in c) return c.focus();
    return self.clients.openWindow('./index.html#today');
  }));
});
