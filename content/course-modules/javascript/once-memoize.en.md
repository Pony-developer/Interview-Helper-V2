Two classic closures:

- `once(fn)` returns a function that calls `fn` only the first time; later calls return the first result;
- `memoize(fn)` remembers results by arguments. Two calls with equal arguments (compare with `JSON.stringify`) must call `fn` once. A cached `undefined` counts as cached.

## Expected output

```text
init first
5 5
3 3 3 2
1
```
