const CACHE = "eldoria-archive-v2";
self.addEventListener("install", event => self.skipWaiting());
self.addEventListener("activate", event => event.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(k => k.startsWith("eldoria-archive-") && k !== CACHE).map(k => caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const url = new URL(req.url);
    const isFrench = url.pathname.endsWith("/data.json");
    const isEnglish = url.pathname.endsWith("/data_en.json");
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req, {ignoreSearch:false});

    // Research note and Harvard HOLLIS source link for glyph 1502st, row 20, column 10.
    if ((isFrench || isEnglish) && cached) {
      const data = await cached.json();
      const cell = data.cells && data.cells.find(item => item.r === 20 && item.c === 10);
      if (cell && cell.m && cell.m.sign === 1502) {
        cell.m.sens = isEnglish
          ? "Gift / offering (SIH?); birth may be possible in some contexts. Comparative hypotheses; the reading of 1502st is not established."
          : "Don / offrande (SIH ?) ; naissance possible dans certains contextes. Hypothèses comparatives, lecture de 1502st non établie.";
        cell.m.mon = [isEnglish
          ? "Maya vase, Kerr K1202 (upper central motif; occurrence associated with AL8 in Maya Corpus, identification to be confirmed). Harvard HOLLIS record: https://hollis.harvard.edu/discovery/viewcomponent/L/8001616043?vid=01HVD_INST:HVD_IMAGES&imageId=urn-3:DOAK.RESLIB:37568447"
          : "Vase maya, Kerr K1202 (motif central supérieur ; occurrence associée à AL8 dans Maya Corpus, identification à confirmer). Notice Harvard HOLLIS : https://hollis.harvard.edu/discovery/viewcomponent/L/8001616043?vid=01HVD_INST:HVD_IMAGES&imageId=urn-3:DOAK.RESLIB:37568447"];
        cell.m.nmon = 1;
      }
      return new Response(JSON.stringify(data), {
        headers: {"Content-Type":"application/json; charset=utf-8", "Cache-Control":"no-store"}
      });
    }
    if (cached) return cached;
    return fetch(req);
  })());
});