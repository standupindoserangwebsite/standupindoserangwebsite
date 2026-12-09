const CACHE_NAME = 'standupindo-serang-shell-v18';
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest?v=13',
  '/manifest.public.webmanifest?v=13',
  '/manifest.admin.webmanifest?v=13',
  '/manifest.member.webmanifest?v=13',
  '/assets/images/favicon.png?v=6',
  '/assets/images/pwa-public-192.png?v=13',
  '/assets/images/pwa-public-512.png?v=13',
  '/assets/images/pwa-admin-192.png?v=13',
  '/assets/images/pwa-admin-512.png?v=13',
  '/assets/images/pwa-member-192.png?v=13',
  '/assets/images/pwa-member-512.png?v=13',
  '/assets/images/open-mic-empty-performer-comedian.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('push', (event) => {
  if (typeof Notification !== 'undefined' && Notification.permission !== 'granted') {
    return;
  }

  let payload = {};
  try {
    const parsed = event.data ? event.data.json() : {};
    payload = parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    payload = { body: event.data?.text() ?? '' };
  }

  const title = typeof payload.title === 'string' ? payload.title : 'Standupindo Serang';
  let image;
  if (typeof payload.image === 'string' && payload.image.trim()) {
    try {
      const imageUrl = new URL(payload.image, self.location.origin);
      if (imageUrl.protocol === 'http:' || imageUrl.protocol === 'https:') image = imageUrl.href;
    } catch {
      image = undefined;
    }
  }
  const options = {
    body: typeof payload.body === 'string' ? payload.body : 'Ada informasi baru untuk kamu.',
    icon: '/assets/images/favicon.png?v=6',
    badge: '/assets/images/favicon.png?v=6',
    silent: false,
    tag: typeof payload.tag === 'string' ? payload.tag : undefined,
    data: { url: typeof payload.url === 'string' ? payload.url : '/' },
    ...(image ? { image } : {}),
  };
  event.waitUntil((async () => {
    try {
      await self.registration.showNotification(title, options);
    } catch (error) {
      console.warn('Push notification could not be shown.', error);
      if (image) {
        try {
          const fallbackOptions = { ...options };
          delete fallbackOptions.image;
          await self.registration.showNotification(title, fallbackOptions);
        } catch (fallbackError) {
          console.error('Push notification fallback could not be shown.', fallbackError);
        }
      }
    }
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url ?? '/', self.location.origin);
  const safeTarget = target.origin === self.location.origin ? target.href : self.location.origin;
  const scopePath = new URL(self.registration.scope).pathname;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const existing = clients.find((client) => {
        const clientUrl = new URL(client.url);
        const scopeRoot = scopePath === '/' ? '/' : scopePath.slice(0, -1);
        return clientUrl.origin === self.location.origin
          && (clientUrl.pathname === scopeRoot || clientUrl.pathname.startsWith(scopePath));
      });
      if (existing) {
        return existing.navigate(safeTarget).then(() => existing.focus());
      }
      return self.clients.openWindow(safeTarget);
    }),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;
  if (requestUrl.pathname.startsWith('/rest/') || requestUrl.pathname.startsWith('/auth/')) return;

  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request).then((response) => {
      if (response) return response;
      if (event.request.mode === 'navigate') return caches.match('/index.html');
      return Response.error();
    })),
  );
});
