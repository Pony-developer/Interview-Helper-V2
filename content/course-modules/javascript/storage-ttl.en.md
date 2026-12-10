Write `createStore(storage, now)`, a wrapper over something like `localStorage` (`getItem`, `setItem`, `removeItem`):

- `set(key, value, ttl)` stores any JSON value; `ttl` in milliseconds is optional;
- `get(key, fallback = null)` returns the value, or `fallback` if it is missing, expired or **damaged**. An expired entry is removed;
- if `setItem` throws, `set` returns `false`, otherwise `true`.

`now()` returns the current time, which makes the code testable.

## Expected output

```text
true true
{ name: 'Ann' } 0
null false 0
fallback null
false
```
