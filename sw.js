// Keeps the program in the phone, so that it opens without a connection. The page is asked from the
// network first: a new version arrives by itself. Data never goes through here.
const CACHE = "fuel";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  const fromNetwork = async () => {
    const response = await fetch(request);
    if (response.ok) await (await caches.open(CACHE)).put(url.pathname, response.clone());
    return response;
  };
  const cached = () => caches.match(url.pathname);
  // Names of the built files change with their content: what is kept is always right.
  const built = url.pathname.includes("/assets/");
  event.respondWith(
    (async () => {
      if (built) return (await cached()) ?? fromNetwork();
      try {
        return await fromNetwork();
      } catch (error) {
        const kept = await cached();
        if (kept) return kept;
        throw error;
      }
    })(),
  );
});
