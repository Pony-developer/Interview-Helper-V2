Implement the core of a URL shortener.

`encode(n)` turns a non-negative integer into **base62** using the alphabet `0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ` (so `0 → "0"`, `61 → "Z"`, `62 → "10"`). `decode(code)` does the reverse.

`createShortener(startId)` returns:

- `shorten(url, alias)`:
  - with an `alias`: it must match `^[A-Za-z0-9_-]{3,30}$`, otherwise return `error: invalid alias`; if the alias is already used, return `error: alias taken`; otherwise store it and return the alias;
  - without an alias: if this URL was already shortened without an alias, return the same code; otherwise take the next id (starting at `startId`), encode it, store it and return the code.
- `resolve(code)`: the long URL, or `404`.

## Expected output

```text
encode: 0 Z 10 ZZ 100 ZZZZZZ
decode: 3817 32974583811
100000
100001
100000
sale
error: alias taken
error: invalid alias
100000 -> https://example.com/a
100001 -> https://example.com/b
sale -> https://example.com/sale
nope -> 404
```
