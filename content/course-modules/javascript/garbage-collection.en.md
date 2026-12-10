You never free memory by hand in JavaScript. The **garbage collector** does it, following one idea: **reachability**.

An object stays alive while you can get to it from the **roots**: global variables, the local variables of running functions, and everything those refer to. The collector marks everything reachable and sweeps away the rest (*mark and sweep*).

```js
let user = { name: "Ann" };
let admin = user;
user = null;    // still reachable through admin
admin = null;   // now unreachable: will be collected some day
```

Two objects that refer only to each other are collected too: what matters is the path from the roots, not the number of references.

Most objects die young, so engines split memory into generations: new objects are checked often and quickly, and survivors move to the "old" space, which is checked rarely.

## A leak is memory you forgot about

Usually it is something still reachable by accident:

| Leak | Cure |
| --- | --- |
| Event listeners on `window` or a long-lived object | `removeEventListener`, or `{ signal }` |
| `setInterval` that is never stopped | `clearInterval` when leaving |
| A cache (`Map`) that only grows | a size limit (LRU) or a `WeakMap` |
| A removed DOM element kept in a variable | don't keep it |
| A closure holding a huge object | keep only the field you need |

```js
// leaks: the listener holds the whole report forever
function showReport(report) {
  window.addEventListener("resize", () => draw(report));
}
// fixed: returns a clean-up function
function showReport2(report) {
  const controller = new AbortController();
  window.addEventListener("resize", () => draw(report), { signal: controller.signal });
  return () => controller.abort();
}
```

## How to find a leak

In DevTools → *Memory* take a heap snapshot, repeat an action ten times (open and close a window), take another and compare. Objects whose number grew by exactly ten are your suspects; *Retainers* shows who holds them.

## Weak references

`WeakMap` and `WeakSet` don't keep their keys alive. `WeakRef` and `FinalizationRegistry` give even more control, but the moment of collection is unpredictable, so don't build program logic on them.
