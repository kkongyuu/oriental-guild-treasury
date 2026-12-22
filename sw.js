const CACHE_NAME = "oriental-guild-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Network-first strategy เพื่อให้ดึงข้อมูล Google Sheets และอัปเดตหน้าเว็บล่าสุดเสมอ
self.addEventListener("fetch", (event) => {
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
