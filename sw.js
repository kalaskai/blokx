"use strict";

const scope = new URL(self.registration.scope);
const home = scope.href;
const index = new URL("index.html", scope).href;
const cachePrefix = `blokx:${home}:`;
const cacheName = `${cachePrefix}v4`;
const assets = new Set([
  "blokx.svg",
  "manifest.webmanifest",
  "icons/blokx-180.png",
  "icons/blokx-192.png",
  "icons/blokx-512.png",
  "icons/blokx-maskable-512.png"
].map((path) => new URL(path, scope).href));

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([home, ...assets].map((url) => new Request(url, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((name) => name.startsWith(cachePrefix) && name !== cacheName);
    await Promise.all(old.map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function loadGame(request) {
  const response = await fetch(request, { cache: "no-cache" }).catch(() => null);
  if (response?.ok) {
    const copy = response.clone();
    await caches.open(cacheName).then((cache) => cache.put(home, copy)).catch(() => {});
    return response;
  }
  return await caches.match(home, { cacheName }) ?? response ?? Response.error();
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  url.search = "";
  if (request.mode === "navigate" && (url.href === home || url.href === index)) {
    event.respondWith(loadGame(request));
  } else if (assets.has(url.href)) {
    event.respondWith(caches.match(url.href, { cacheName }).then((response) => response ?? fetch(request)));
  }
});
