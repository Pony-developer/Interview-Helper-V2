A **Proxy** wraps an object and intercepts operations on it: reading, writing, deleting, calling. Each interception is a function called a **trap**.

```js
const user = { name: "Ann" };
const safe = new Proxy(user, {
  get(target, key, receiver) {
    if (!(key in target)) throw new ReferenceError(`No field "${String(key)}"`);
    return Reflect.get(target, key, receiver);
  },
  set(target, key, value, receiver) {
    if (key === "age" && value < 0) throw new RangeError("bad age");
    return Reflect.set(target, key, value, receiver);
  },
});
console.log(safe.name);  // Ann
safe.age = 30;           // passes through to user
console.log(user.age);   // 30
```

| Trap | Intercepts |
| --- | --- |
| `get`, `set` | `p.x`, `p.x = 1` |
| `has` | `"x" in p` |
| `deleteProperty` | `delete p.x` |
| `ownKeys` | `Object.keys(p)`, `for...in` |
| `apply`, `construct` | `p()`, `new p()` |

## Reflect

`Reflect` has a function for every trap with the same arguments, which does the default action. Use it instead of `target[key]`: passing `receiver` makes getters see the correct `this`.

`set` must return `true` on success; otherwise strict mode throws a TypeError. `Reflect.set` already returns the right value.

## What it is used for

- reactivity in Vue: reading remembers who depends on the data, writing notifies them;
- validation, default values, access logs;
- negative indexes, read-only views, mocks in tests.

```js
const withDefault = (obj, value) => new Proxy(obj, {
  get: (t, k, r) => (Reflect.has(t, k) ? Reflect.get(t, k, r) : value),
});
const counts = withDefault({}, 0);
for (const ch of "hello") counts[ch]++;
console.log(counts.l, counts.z); // 2 0
```

## Limits

- `proxy !== target`: they are different objects for `===`, `Set` and `WeakMap`.
- `Map`, `Set`, `Date` and classes with `#private` fields keep data in hidden slots, so a bare proxy of them throws a TypeError on method calls. Bind methods to the target in `get`.
- It is slower than ordinary access. Don't use it in hot loops.
