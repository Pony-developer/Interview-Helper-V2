When values arrive over time (pages from an API, chunks of a file, messages from a socket), you need an **async iterator**: its `next()` returns a promise. The loop is `for await...of`, and the easiest way to make one is an **async generator**.

```js
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function* ticks(count, ms) {
  for (let i = 1; i <= count; i++) {
    await wait(ms);
    yield i;
  }
}
for await (const n of ticks(3, 10)) console.log("tick", n);
```

## The best use: pagination

The consumer sees one flat list and doesn't know about pages:

```js
async function* allUsers() {
  let url = "/api/users?page=1";
  while (url) {
    const res = await fetch(url);
    const page = await res.json();
    yield* page.items;
    url = page.next;          // null on the last page
  }
}
for await (const user of allUsers()) {
  if (user.name === "Ann") break;  // the remaining pages are never requested
}
```

Laziness saves requests here: after `break`, the generator stops.

## Streams

The body of a `fetch` response can be read in chunks, without loading it all into memory:

```js
const res = await fetch("/big.txt");
const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
let total = 0;
while (true) {
  const { value, done } = await reader.read();
  if (done) break;
  total += value.length;
}
```

In Node streams are async iterables, so `for await (const chunk of stream)` works directly.

## Cleaning up

If the loop stops early, the iterator's `return()` is called, so put clean-up into `finally` inside the generator: closing a connection, cancelling a reader.
