`for...of`, spread, destructuring, `Array.from`, `new Map(...)` and `Promise.all` work with arrays, strings, maps, sets and much more. They all rely on one agreement: the **iteration protocol**.

- An object is **iterable** if it has a method `[Symbol.iterator]()` that returns an iterator.
- An **iterator** has a method `next()` that returns `{ value, done }`.

```js
const it = ["a", "b"][Symbol.iterator]();
console.log(it.next()); // { value: 'a', done: false }
console.log(it.next()); // { value: 'b', done: false }
console.log(it.next()); // { value: undefined, done: true }
```

`for...of` does exactly that: it asks for an iterator and calls `next()` until `done`.

## Making your own object iterable

```js
const range = {
  from: 1,
  to: 4,
  [Symbol.iterator]() {
    let current = this.from;
    const last = this.to;
    return {
      next: () => current <= last
        ? { value: current++, done: false }
        : { value: undefined, done: true },
    };
  },
};
console.log([...range], Math.max(...range)); // [ 1, 2, 3, 4 ] 4
```

## Laziness

An iterator computes values **on request**. It can describe a huge or infinite sequence without storing it. Just don't spread an infinite one: `[...infinite]` never ends.

## Iterable or array-like?

| | Has | Example |
| --- | --- | --- |
| Iterable | `Symbol.iterator` | `Map`, `Set`, a string |
| Array-like | indexes and `length` | `{ 0: "a", length: 1 }` |

Strings, `arguments` and `NodeList` are both. `Array.from` accepts either and gives a real array. An ordinary object `{}` is neither: use `Object.entries`.

## Iterator helpers

New engines have `map`, `filter`, `take`, `drop` and `toArray` right on iterators. Unlike array methods, they are lazy:

```js
const lazy = new Set([1, 2, 3, 4]).values().filter((n) => n % 2 === 0).map((n) => n * 10);
console.log([...lazy]); // [ 20, 40 ]
```
