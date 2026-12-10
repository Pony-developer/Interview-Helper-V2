## First measure

Intuition about speed is usually wrong. Measure with `performance.now()`, `console.time` or the *Performance* tab in DevTools, and fix the slowest part.

```js
const start = performance.now();
doWork();
console.log(`${(performance.now() - start).toFixed(1)} ms`);
```

## The algorithm matters most

For 10 000 elements an O(n²) algorithm makes 100 million steps, and an O(n) one makes 10 thousand. No micro-optimisation can make up for that. The most frequent hidden O(n²):

```js
// slow: includes scans the whole array on every step
const common = a.filter((x) => b.includes(x));
// fast: a Set answers at once
const inB = new Set(b);
const common2 = a.filter((x) => inB.has(x));
```

Other hidden loops inside loops: `indexOf`, `find`, `shift`, and spread in `reduce` (`(acc, x) => [...acc, x]`).

| Operation | Array | Map / Set / object |
| --- | --- | --- |
| by index or key | O(1) | O(1) |
| search by value | O(n) | O(1) |
| add to the end | O(1) | O(1) |
| add to the start | O(n) | n/a |

## What the engine likes

V8 watches which types reach a function and compiles a fast version for them. If other types arrive, it has to give up (*deoptimise*).

- Create objects with the same fields in the same order: then they share one **hidden class**.
- Set a field to `null` rather than `delete` it.
- Don't mix numbers, strings and holes in one array.
- Call a function with arguments of the same type.

This matters only in hot code that runs millions of times.

## In the browser the DOM is slower than JavaScript

- Don't alternate reading sizes (`offsetHeight`) with writing styles: each pair forces the browser to recalculate the layout (**layout thrashing**). First read everything, then write everything.
- Animate `transform` and `opacity`: the GPU handles them.
- Insert a hundred elements at once, not one by one.
- Limit frequent events with `debounce` and `throttle`.
- Load heavy code with `import()` on demand, and move heavy computing into a Worker.
