Write `cachedAsync(load, ttl, now)`, which returns `get(key)`:

- a fresh value (younger than `ttl`) is returned from the cache;
- simultaneous requests for one key give **one** call of `load`;
- an expired value is loaded again; if that fails, the **old** value is returned;
- if there was no old value, the error goes to the caller and isn't cached.

`now()` gives the time; the age is counted from the moment the value was loaded.

## Expected output

```text
[ 'a@0', 'a@0', 'b@0' ] calls: 2
a@0 calls: 2
a@100 calls: 3
a@100 calls: 4
offline
new@500 a@500 calls: 7
```
