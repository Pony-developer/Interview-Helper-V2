Build settings on prototypes instead of copies. `layer(parent, values)` returns an object that:

- inherits from `parent` (which may be `null`), and has `values` as its own properties;
- has a **non-enumerable** method `source(key)`, which returns `"own"`, `"inherited"` or `"missing"`.

Changes to the parent must be visible in the child until the child overrides them.

## Expected output

```text
dark 14
16
own inherited missing
[ 'theme' ]
20 16 own
```
