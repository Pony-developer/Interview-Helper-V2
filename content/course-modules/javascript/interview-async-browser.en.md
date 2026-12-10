**How does the event loop work?**
One thread. First the current code runs to the end, then all the microtasks (promises), then one macrotask (a timer, an event), then all the microtasks again, then possibly a redraw.

**Microtask or macrotask?**
Micro: `then`, `await`, `queueMicrotask`, `MutationObserver`. Macro: `setTimeout`, events, messages.

**What states does a promise have?**
Pending, fulfilled, rejected. Once settled, it doesn't change.

**`Promise.all`, `allSettled`, `race`, `any`?**
All or the first error; reports on everybody; the first to finish; the first success.

**What is wrong with `await` in a loop?**
Operations run one after another. If they are independent, use `Promise.all`, or a pool with a limit.

**How do you cancel a request?**
`AbortController`: pass `signal` to `fetch`, call `abort()`.

**`debounce` or `throttle`?**
`debounce` waits for a pause (search as you type), `throttle` runs no more than once in N ms (scroll).

**What is event delegation?**
One listener on a parent; `event.target.closest(...)` finds out what was clicked. Works thanks to bubbling.

**`stopPropagation` or `preventDefault`?**
The first stops the event from rising. The second cancels the browser's action.

**cookie, localStorage or sessionStorage?**
A cookie is small and goes to the server; `localStorage` stays until deleted; `sessionStorage` until the tab closes.

**What is CORS?**
A browser rule: a page reads another origin's answers only if that server allows it.

**XSS and CSRF?**
XSS: somebody else's script runs on your page (escape text, CSP). CSRF: a foreign page sends a request with your cookie (SameSite, tokens).

**What causes memory leaks?**
Forgotten listeners, timers, growing caches, references to deleted elements.

**`defer` or `async`?**
`defer` runs after the HTML in order; `async` as soon as it loads, in any order.

## If you don't know the answer

Say so and think aloud: "I haven't used that, but judging by the name…". Interviewers value reasoning more than memory. For a coding task: repeat the conditions, ask about the edges, name a simple solution, write it, check with an example, then improve.
