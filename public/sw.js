const CACHE_NAME = "clash-shell-v203";
const APP_SHELL = ["/", "/manifest.json", "/icon.svg?v=clash-exact-upload-20261227-v3"];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

async function clashSaveIncomingShare(request) {
  const form = await request.formData();
  const files = form.getAll("files").filter(file => file && typeof file.name === "string" && typeof file.arrayBuffer === "function" && file.size > 0).slice(0, 3);
  const payload = {
    title: String(form.get("title") || ""),
    text: String(form.get("text") || ""),
    url: String(form.get("url") || ""),
    receivedAt: Date.now(),
    files: files.map(file => ({ name: file.name, type: file.type || "application/octet-stream", lastModified: file.lastModified || Date.now(), blob: file }))
  };
  const db = await new Promise((resolve, reject) => {
    const open = indexedDB.open("clash-share-target", 1);
    open.onupgradeneeded = () => {
      if (!open.result.objectStoreNames.contains("inbox")) open.result.createObjectStore("inbox");
    };
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error || new Error("Could not open share inbox"));
  });
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction("inbox", "readwrite");
      tx.objectStore("inbox").put(payload, "latest");
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error("Could not save shared file"));
      tx.onabort = () => reject(tx.error || new Error("Share save aborted"));
    });
  } finally {
    db.close();
  }
}

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method === "POST" && url.origin === self.location.origin && (url.pathname === "/share-target" || url.pathname === "/share-target/")) {
    event.respondWith((async () => {
      try {
        await clashSaveIncomingShare(request);
        return Response.redirect(new URL("/", request.url), 303);
      } catch (error) {
        return new Response("تعذر استلام الملف في CLASH. افتح التطبيق وحاول المشاركة مرة أخرى.", {
          status: 500,
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      }
    })());
    return;
  }
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname === "/chat") return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put("/", copy));
        }
        return response;
      }).catch(async () => (await caches.match("/")) || new Response("CLASH غير متصل بالإنترنت الآن.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      }))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }))
  );
});