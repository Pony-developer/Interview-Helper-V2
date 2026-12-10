An API allows a limited number of requests. Write `createLimiter(limit, windowMs, now)` with the method `allow(key)`, which returns `true` if in the last `windowMs` milliseconds this key has had fewer than `limit` **allowed** calls, and `false` otherwise.

Refused calls don't count. Each key is counted separately. `now()` gives the time. Old entries must not pile up in memory: the method `size()` returns the total number of stored times.

## Expected output

```text
0 ann: true
10 ann: true
20 ann: false
20 bob: true
99 ann: false
100 ann: true
105 ann: false
110 ann: true
stored: 3
stored: true
```
