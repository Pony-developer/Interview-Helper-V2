Write three strategies. Each takes `(key, cache, network)`, where `cache` is a `Map` and `network(key)` returns a promise (and may fail), and returns a promise of the answer. Successful answers go into the cache.

- `cacheFirst`: from the cache, otherwise the network;
- `networkFirst`: from the network; if it fails, from the cache; if it isn't there either, the network's error;
- `staleWhileRevalidate`: from the cache at once while refreshing in the background (errors there are ignored); if the cache is empty, wait for the network.

## Expected output

```text
app.js v1
app.js v1
news v2
news v2
error: offline
list v1
list v1
list v2 new v2
```
