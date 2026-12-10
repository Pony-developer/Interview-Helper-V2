## Promises

| I want | I write |
| --- | --- |
| wait for all, fail on the first error | `await Promise.all(list)` |
| wait for all, errors included | `await Promise.allSettled(list)` |
| the first to finish | `await Promise.race(list)` |
| the first success | `await Promise.any(list)` |
| one after another | `for (const x of list) await f(x)` |
| all at once | `await Promise.all(list.map(f))` |
| a pause | `await new Promise((r) => setTimeout(r, ms))` |
| a time limit for `fetch` | `fetch(url, { signal: AbortSignal.timeout(5000) })` |

The order of execution: **current code → all microtasks → one task → all microtasks → …**

## A reliable request

```js
async function api(path, options) {
  const res = await fetch(path, { signal: AbortSignal.timeout(8000), ...options });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.status === 204 ? null : res.json();
}
```

## DOM

| I want | I write |
| --- | --- |
| find | `document.querySelector("#id .class")` |
| find all | `[...document.querySelectorAll("li")]` |
| text | `el.textContent = "..."` |
| a class | `el.classList.toggle("open", isOpen)` |
| create | `Object.assign(document.createElement("li"), { textContent: "..." })` |
| delete | `el.remove()` |
| a data attribute | `el.dataset.userId` |
| the nearest parent | `el.closest(".card")` |
| form data | `Object.fromEntries(new FormData(form))` |

## Events

| I want | I write |
| --- | --- |
| subscribe | `el.addEventListener("click", fn)` |
| only once | `{ once: true }` |
| unsubscribe in bulk | `{ signal: controller.signal }` |
| cancel the browser's action | `e.preventDefault()` |
| delegation | `const item = e.target.closest(".item")` |

## this in ten seconds

| Call | `this` |
| --- | --- |
| `obj.f()` | `obj` |
| `f()` | `undefined` |
| `new F()` | the new object |
| `f.call(x)`, `f.bind(x)()` | `x` |
| an arrow | as outside |

## Choosing a structure

| The task | Structure |
| --- | --- |
| "is it there?" many times | `Set` |
| key → value, keys from users | `Map` |
| a record with known fields | object |
| order matters | array |
| data that should vanish with an object | `WeakMap` |
