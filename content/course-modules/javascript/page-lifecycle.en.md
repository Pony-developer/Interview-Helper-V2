A page is born, lives, sometimes falls asleep and disappears. Every moment has its event, and there are two typical mistakes: the code ran **too early**, or the data was saved **too late**.

## Birth

| Event | What is there already |
| --- | --- |
| `document`: `DOMContentLoaded` | all the HTML is parsed, scripts with `defer` have run |
| `window`: `load` | images, styles and frames as well |

```js
function ready(fn) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn, { once: true });
  } else {
    fn();                    // too late to wait: the tree is ready
  }
}
```

The `readyState` check (`loading` → `interactive` → `complete`) is for scripts that may load late, with `async` for example. A handler for an event that has already passed will never run.

## defer, async or module

| | Blocks HTML parsing | Order | And `DOMContentLoaded` |
| --- | --- | --- | --- |
| `<script>` | yes | as written | the event waits for it |
| `defer` | no | as written | the event waits for it |
| `async` | no | whoever loads first | independent |
| `type="module"` | no | like `defer` | the event waits for it |

A script inserted with `document.createElement("script")` behaves like `async`. To keep the order, set `script.async = false`.

## Has a resource loaded?

```js
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(script);
    script.onerror = () => reject(new Error(`failed: ${src}`));
    document.head.append(script);
  });
}
```

`load` and `error` on elements **don't bubble**. You can catch them on `document` only in the capturing phase: `addEventListener("error", fn, true)`. For images there is a ready promise: `await img.decode()`.

## Sleep

When a person switches to another tab, timers slow down, and on a phone the page may simply be unloaded without any event. So the last reliable moment is `visibilitychange`:

```js
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    navigator.sendBeacon("/analytics", JSON.stringify(collectStats()));
  }
});
```

`sendBeacon` puts a small request into the browser's queue: it will be sent even if the page is closed. `fetch(url, { method: "POST", body, keepalive: true })` does the same. An ordinary `fetch` would be aborted.

## Farewell

```js
const warn = (event) => event.preventDefault();   // shows the browser's own question
form.addEventListener("input", () => window.addEventListener("beforeunload", warn), { once: true });
form.addEventListener("submit", () => window.removeEventListener("beforeunload", warn));
```

- You can't show a text of your own: the browser has a standard one, because scammers abused custom texts.
- The question appears only if the person has done something on the page.
- Add the handler **only when there is something to lose**: unsaved changes.

Avoid the `unload` event: it is unreliable, and browsers are gradually giving it up.

## Coming back from the cache

After the Back button the browser may show the saved **live** page (bfcache): JavaScript doesn't start again, and there is no `load`. If the data may be out of date:

```js
window.addEventListener("pageshow", (event) => {
  if (event.persisted) refreshCart();
});
```

In most browsers an `unload` handler deprives the page of this quick return. One more reason to do without it.

Read more: [DOMContentLoaded, load, beforeunload, unload](https://javascript.info/onload-ondomcontentloaded), [Scripts: async, defer](https://javascript.info/script-async-defer).
