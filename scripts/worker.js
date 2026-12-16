export function installWorker(VERSION, URLS) {
  self.addEventListener("install", (event) => {
    event.waitUntil(
      caches
        .open(VERSION)
        .then((cache) =>
          cache.addAll(
            URLS.map((path) => new Request(path, { cache: "reload" })),
          ),
        ),
    );
  });
  self.addEventListener("activate", (event) => {
    event.waitUntil(
      (async () => {
        for (const name of await caches.keys()) {
          if (name.startsWith("kidkamrai-") && name !== VERSION)
            await caches.delete(name);
        }
        await self.clients.claim();
      })(),
    );
  });
  self.addEventListener("fetch", (event) => {
    const request = event.request;
    const url = new URL(request.url);
    const path =
      request.mode === "navigate"
        ? url.pathname.replace(/\/index\.html$/, "/").replace(/\/?$/, "/")
        : url.pathname;
    if (
      request.method !== "GET" ||
      url.origin !== location.origin ||
      !URLS.includes(path)
    )
      return;
    event.respondWith(
      (async () => {
        const cached = await (await caches.open(VERSION)).match(path);
        if (cached && path.startsWith("/_astro/")) return cached;
        try {
          return await fetch(request);
        } catch (error) {
          if (cached) return cached;
          throw error;
        }
      })(),
    );
  });
}
