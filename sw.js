const version = 'chronos-4'
self.addEventListener('install', (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(version)
      const paths = await (await fetch('./assets.json', { cache: 'no-store' })).json()
      for (let i = 0; i < paths.length; i += 10)
        await cache.addAll(paths.slice(i, i + 10).map((url) => new Request(url, { cache: 'reload' })))
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith('chronos-') && k !== version) await caches.delete(k)
      await clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (e) => {
  if (e.request.url.startsWith(self.registration.scope))
    e.respondWith(
      caches
        .open(version)
        .then(async (c) => (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)),
    )
})
