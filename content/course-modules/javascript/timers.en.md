## setTimeout and setInterval

```js
const id = setTimeout((name) => console.log("Hi,", name), 500, "Ann");
clearTimeout(id);               // changed our mind

let n = 0;
const tick = setInterval(() => {
  n++;
  if (n === 3) clearInterval(tick);
}, 100);
```

`setInterval` doesn't wait for your work to finish. If the callback is slow or asynchronous, calls pile up. A **recursive `setTimeout`** guarantees a pause between runs and lets you change the delay:

```js
async function poll(delay = 1000) {
  try {
    await checkServer();
    delay = 1000;
  } catch {
    delay = Math.min(delay * 2, 30000);  // back off on errors
  }
  setTimeout(poll, delay, delay);
}
```

Details worth knowing: nested timers are slowed to at least 4 ms, background tabs to about one second, and the maximum delay is about 24.8 days. Always clear timers when a component goes away.

## Breaking up heavy work

A task longer than 50 ms makes the page feel sluggish. Cut it into pieces and give the browser a break between them:

```js
async function processAll(items, handle) {
  let last = performance.now();
  for (const item of items) {
    handle(item);
    if (performance.now() - last > 16) {
      await new Promise((r) => setTimeout(r)); // a new task: the page can redraw
      last = performance.now();
    }
  }
}
```

Note that `await Promise.resolve()` would **not** help: it is a microtask, and all the microtasks run before redrawing. An endless chain of microtasks freezes the page just like an endless loop.

## Which tool to choose

| Task | Tool |
| --- | --- |
| Run a bit later | `setTimeout` |
| Before the next redraw | `requestAnimationFrame` |
| When the browser is idle | `requestIdleCallback` |
| Right after the current code | `queueMicrotask` |
| Really heavy computing | a Web Worker: another thread |
