Short answers that can be said out loud in under a minute. Cover the answer, try it yourself, then compare.

**How do `let`, `const` and `var` differ?**
`var` is visible in the whole function and is `undefined` before its line. `let` and `const` live in a block, and touching them before their line throws a ReferenceError (the TDZ). `const` can't be reassigned, but the object inside it can change.

**What is a closure?**
A function plus the variables around the place where it was created. It keeps access to them after the outer function has ended. Used for private data, configured functions and callbacks.

**How is `this` determined?**
By the call: with `new`, the new object; with `call`/`apply`/`bind`, what was passed; `obj.f()`, the object before the dot; otherwise `undefined` (strict mode). An arrow takes `this` from outside.

**What is a prototype?**
An object in which missing properties are looked up. Chains of prototypes are how inheritance works; `class` is a convenient form of it.

**`==` or `===`?**
`===` compares without conversion. `==` converts types by an algorithm. I use `===`, except `x == null` as a check for both empty values.

**`null` or `undefined`?**
`undefined`: not assigned yet. `null`: deliberately empty.

**How to copy an object?**
Shallowly: `{ ...obj }`. Deeply: `structuredClone(obj)`. JSON loses dates, `undefined`, `Map`.

**How do arrow functions differ from ordinary ones?**
No own `this`, `arguments` or `prototype`; can't be called with `new`; can't be generators.

**What is hoisting?**
Declarations are registered before the code runs. Functions can be called early, `var` gives `undefined`, `let` and `const` throw.

**`map` or `forEach`?**
`map` returns a new array, `forEach` returns nothing.

**How are `Map` and `Object` different?**
A `Map` has any keys, keeps the order, knows its size and has no inherited keys.

**What is currying?**
Turning `f(a, b)` into `f(a)(b)`, to fix some arguments in advance.

**What is a pure function?**
The same input gives the same output, with no side effects.

**What are generators for?**
Functions that pause at `yield`: lazy sequences, own iterators, pipelines.
