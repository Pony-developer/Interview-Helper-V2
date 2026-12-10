A **service worker** is a script that a browser runs separately from the page. It stands between the page and the network: every request goes through it, and it decides what to answer. That is how a site opens on the underground.

```js
// main.js
navigator.serviceWorker?.register("/sw.js");
```

```js
// sw.js
const CACHE = "v1";
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/", "/app.js", "/style.css"])));
});
self.addEventListener("activate", (e) => {   // delete old caches
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
});
self.addEventListener("fetch", (e) => {
  e.respondWith(caches.match(e.request).then((hit) => hit ?? fetch(e.request)));
});
```

## Caching strategies

| Strategy | How | For what |
| --- | --- | --- |
| Cache first | from the cache, and if missing, from the network | files with a hash in the name, fonts |
| Network first | from the network, and if it fails, from the cache | news, prices |
| Stale while revalidate | from the cache at once, refresh in the background | avatars, lists |
| Network only | never cache | payments |

## Traps

- It works over HTTPS only (and on `localhost`).
- A new version waits until all tabs with the old one are closed. Hence "I deployed, but users see the old site".
- It may be stopped at any moment, so don't keep data in its variables: use IndexedDB.
- A mistake in the caching rules lives with users for weeks. Start with the simplest strategy, or with a library such as Workbox.

## A progressive web app (PWA)

A service worker + a `manifest.webmanifest` file (name, icons, colours) + HTTPS = a site that can be installed on the home screen, opens without an address bar and works offline. It's cheaper than two native applications, though access to the phone's capabilities is narrower.
