/* Prepio service worker — offline-first app shell with network-first pages. */
const VERSION = "prepio-v1"
const PRECACHE_URLS = ["/", "/manifest.json", "/icons/prepio-192.png", "/icons/prepio-512.png", "/offline"]

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return

  const url = new URL(request.url)

  // Never cache API calls (AI features need the network).
  if (url.pathname.startsWith("/api/")) return

  // Page navigations: network-first, fall back to cache, then the offline page.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          caches.open(VERSION).then((cache) => cache.put(request, copy))
          return response
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match("/offline"))
            .then((page) => page || caches.match("/"))
        )
    )
    return
  }

  const cacheFirst = () =>
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((response) => {
          if (response && response.status === 200 && (response.type === "basic" || url.origin !== self.location.origin)) {
            const copy = response.clone()
            caches.open(VERSION).then((cache) => cache.put(request, copy))
          }
          return response
        })
        .catch(() => cached)
      return cached || fetchPromise
    })

  // Same-origin + cross-origin static assets: stale-while-revalidate.
  event.respondWith(cacheFirst())
})
