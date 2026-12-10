Write two functions without using `new`, `instanceof` or `Reflect.construct`:

- `create(Fn, ...args)` does what `new Fn(...args)` does, including the case where the constructor returns an object;
- `isInstance(obj, Fn)` does what `obj instanceof Fn` does. Primitives are never instances.

## Expected output

```text
3 7 true
{ replaced: true } true
true true false
true false false
```
