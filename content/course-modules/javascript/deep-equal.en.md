Write `deepEqual(a, b)`:

- primitives are compared with `Object.is` (so `NaN` equals `NaN`, and `0` doesn't equal `-0`);
- arrays are equal when they have the same length and equal elements; an array never equals a plain object;
- objects: the same set of own keys and equal values; their prototypes must be the same;
- `Date`s by time, `Map`s and `Set`s by contents (`Map` keys by `Object.is`, values deeply; `Set` elements by `Object.is`);
- circular references must not hang it.

## Expected output

```text
= = ≠ ≠ = ≠ = = = ≠ = ≠
```
