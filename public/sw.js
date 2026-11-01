const CACHE_NAME = "swiss-properties-v3";
const PORTAL_CACHE = "swiss-portal-v3";
// Only public pages are precached. Authenticated dashboards must never be
// written to disk by the installer, or the next person on a shared device can
// see them from the cache.
const ADMIN_STATIC = ["/login"];
const PORTAL_STATIC = ["/portal/login"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(CACHE_NAME).then((c) => c.addAll(ADMIN_STATIC).catch(() => {})),
      caches.open(PORTAL_CACHE).then((c) => c.addAll(PORTAL_STATIC).catch(() => {})),
    ])
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== PORTAL_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  // Other sites (e.g. property photos linked from images.unsplash.com) load normally: fetching
  // them from here is blocked by the site's connect-src, which broke every external image.
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  const isPortal = url.pathname.startsWith("/portal/");
  const cacheName = isPortal ? PORTAL_CACHE : CACHE_NAME;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        // Cache successful portal page navigations for offline fallback. Never
        // cache a redirect (for example the login page after the session ended).
        if (isPortal && res.ok && !res.redirected && event.request.mode === "navigate") {
          const clone = res.clone();
          caches.open(cacheName).then((c) => c.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

// The page asks for this on sign-out, so a shared device cannot show the
// previous user's cached portal pages.
self.addEventListener("message", (event) => {
  if (event.data?.type !== "CLEAR_CACHES") return;
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
  );
});

// ── Push Notifications ────────────────────────────────────────────────────────

self.addEventListener("push", (event) => {
  if (!event.data) return;
  let data;
  try {
    data = event.data.json();
  } catch {
    data = { title: "Swiss Properties", body: event.data.text() };
  }

  const options = {
    body: data.body ?? "",
    icon: data.icon ?? "/logo.png",
    badge: "/logo.png",
    vibrate: [100, 50, 100],
    tag: data.tag ?? "swiss-properties",
    renotify: true,
    data: { url: data.url ?? "/portal/dashboard" },
  };

  event.waitUntil(self.registration.showNotification(data.title ?? "Swiss Properties", options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url ?? "/portal/dashboard";
  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windowClients) => {
        for (const client of windowClients) {
          if (client.url.includes(targetUrl) && "focus" in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) return clients.openWindow(targetUrl);
      })
  );
});
