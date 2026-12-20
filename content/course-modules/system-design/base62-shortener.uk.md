Реалізуйте ядро скорочувача посилань.

`encode(n)` перетворює невід'ємне ціле на **base62** з абеткою `0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ` (тож `0 → "0"`, `61 → "Z"`, `62 → "10"`). `decode(code)` робить зворотне.

`createShortener(startId)` повертає:

- `shorten(url, alias)`:
  - з `alias`: він має відповідати `^[A-Za-z0-9_-]{3,30}$`, інакше поверніть `error: invalid alias`; якщо аліас уже використано, поверніть `error: alias taken`; інакше збережіть його й поверніть аліас;
  - без аліасу: якщо цей URL уже скорочували без аліасу, поверніть той самий код; інакше візьміть наступний id (починаючи з `startId`), закодуйте, збережіть і поверніть код.
- `resolve(code)`: довгий URL або `404`.

## Очікуваний вивід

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
