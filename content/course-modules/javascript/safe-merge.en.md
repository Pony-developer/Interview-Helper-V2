Write `deepMerge(target, source)`, which returns a **new** object:

- plain objects are merged recursively, everything else (arrays included) is replaced by the value from `source`;
- neither argument changes;
- the keys `__proto__`, `constructor` and `prototype` are skipped, so that a malicious JSON can't spoil all objects.

## Expected output

```text
{ port: 80, db: { host: 'b', user: 'u' }, tags: [ 9 ], extra: null }
a [ 1, 2, 3 ] true
undefined undefined [ 'ok' ]
```
