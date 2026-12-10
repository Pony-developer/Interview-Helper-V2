## What happens when a function is called

The engine creates an **execution context** and pushes it on the call stack. Inside there are:

- a **lexical environment** for `let`, `const` and classes, with a link outward;
- a **variable environment** for `var` and function declarations;
- the value of `this`.

Two phases follow. During **creation** declarations are registered: functions entirely, `var` as `undefined`, `let`/`const` as "not initialised". During **execution** the lines run. Hoisting and the TDZ are simply a consequence of the first phase.

```js
console.log(typeof hello, x);   // function undefined
function hello() {}
var x = 1;
```

When the function ends, its context leaves the stack. But if some closure still refers to its environment, the environment stays in memory.

## From source to machine code

```text
source → parser → AST → interpreter (bytecode) → profiler → optimising compiler
                                  ↑___________ deoptimisation ___________↓
```

1. The **parser** builds an abstract syntax tree (AST). Functions that aren't called at once are only skimmed (lazy parsing).
2. The **interpreter** (Ignition in V8) starts working quickly.
3. The **profiler** watches hot functions and the types they receive.
4. The **optimising compiler** (TurboFan) produces fast machine code, assuming that the types won't change.
5. If the assumption fails, there is **deoptimisation**: back to bytecode.

## Hidden classes and inline caches

Objects with the same fields in the same order share a **hidden class**: a map of where each field lies. Where the code reads `p.x`, the engine remembers "for this class, x is at offset 0" and next time goes straight there. This is an **inline cache**.

| The call site has seen | Name | Speed |
| --- | --- | --- |
| 1 class | monomorphic | fastest |
| 2 to 4 | polymorphic | fine |
| more | megamorphic | slow |

```js
const a = { x: 1, y: 2 };
const b = { y: 2, x: 1 };   // another order: a different hidden class!
```

## Where data lives

It is often said that "primitives are on the stack and objects on the heap". In reality the engine decides for itself, and what matters to you is only this: primitives are compared and copied **by value**, objects **by reference**.
