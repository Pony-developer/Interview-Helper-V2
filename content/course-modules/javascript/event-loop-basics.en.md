JavaScript runs your code on **one thread**: one thing at a time. And yet a page can wait for the network, run timers and react to clicks. The trick is that *waiting* is done by the host (browser or Node), and your code only runs when there is something to do.

## The players

- **Call stack**: the functions running right now.
- **Host APIs**: timers, network, disk. They work outside your thread.
- **Task queue** (macrotasks): callbacks that are ready: a timer fired, a click happened, a message arrived.
- **Microtask queue**: promise reactions (`then`, code after `await`) and `queueMicrotask`.

## The loop

1. Take one task from the task queue and run it **to the end**.
2. Run **all** the microtasks, including those added along the way.
3. If it is time, redraw the page (usually 60 times a second).
4. Repeat.

```js
console.log("1 sync");
setTimeout(() => console.log("4 task"), 0);
Promise.resolve().then(() => console.log("3 microtask"));
console.log("2 sync");
```

The order is always sync code, then microtasks, then the next task. `setTimeout(..., 0)` means "as soon as possible after everything else", not "now".

## Run to completion

Nothing can interrupt a running function. That is convenient (no other code changes your variables halfway through) and dangerous: a loop of two seconds freezes the page for two seconds. No clicks, no scrolling, no animation.

```js
setTimeout(() => console.log("timer"), 10);
const start = Date.now();
while (Date.now() - start < 100);  // blocks everything
console.log("loop finished");      // prints first, "timer" comes 90 ms late
```

So the delay of a timer is a **minimum**, not a guarantee.
