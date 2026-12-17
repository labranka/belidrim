// Optional, explicitly downloaded offline tools. Online navigation and the
// existing router always use the network first. This worker never writes data.
const CACHE = 'belidrim:public:v1';

self.addEventListener('activate', event =>
  event.waitUntil(self.clients.claim()),
);

self.addEventListener('fetch', event => {
  const req = event.request;
  if (
    req.method !== 'GET' ||
    req.headers.has('X-BeliDrim-Download') ||
    req.headers.has('range')
  )
    return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  let path = url.pathname;
  const documentPath = /^\/(?:[a-z-]+(?:\.html)?)?$/.test(path);
  if (
    !documentPath &&
    !path.startsWith('/src/') &&
    !['/site.webmanifest', '/beli-drim.vcf'].includes(path)
  )
    return;
  if (documentPath)
    path = path.replace(/\.html$/, '').replace(/^\/index$/, '/');
  // Match only the public key, never the entered shipment query. Codes and
  // dimensions are read locally by the page after the browser restores the URL.
  event.respondWith(
    fetch(req).catch(async error => {
      const saved = await caches.match(new URL(path, self.location.origin), {
        cacheName: CACHE,
        ignoreVary: true,
      });
      if (saved) return saved;
      throw error;
    }),
  );
});
