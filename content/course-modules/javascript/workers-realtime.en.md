## Web Workers: another thread

Heavy computing in the main thread freezes the page. A worker runs in parallel, has no access to the DOM and talks with messages:

```js
// main.js
const worker = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
worker.postMessage({ numbers });
worker.onmessage = (e) => console.log("sum", e.data);

// worker.js
onmessage = (e) => postMessage(e.data.numbers.reduce((a, b) => a + b, 0));
```

Messages are **copied** by the same algorithm as `structuredClone`, so functions and DOM elements can't be sent. Large buffers can be **transferred** without copying: `postMessage(buffer, [buffer])`. The practices of this course run in exactly such a worker.

A **service worker** is something else: a proxy between the page and the network. It makes a site work offline and receives push notifications.

## Live data

| | Direction | When |
| --- | --- | --- |
| Polling | the client asks every N seconds | simple and rare updates |
| Server-Sent Events | server → client | notifications, AI answers, feeds |
| WebSocket | both ways | chats, games, shared editing |

```js
const socket = new WebSocket("wss://example.com/chat");
socket.onmessage = (e) => show(JSON.parse(e.data));
socket.onclose = () => setTimeout(connect, 1000); // reconnect yourself, with a growing pause
```

`EventSource` (SSE) reconnects by itself and works over ordinary HTTP.

## Binary data

- `ArrayBuffer`: a block of raw memory, can't be read directly;
- `Uint8Array`, `Float32Array`…: a **view** on it as an array of numbers;
- `Blob` and `File`: file-like data with a type.

```js
const bytes = new TextEncoder().encode("Привіт");
console.log(bytes.length);                        // 12: Cyrillic letters take two bytes
console.log(new TextDecoder().decode(bytes));     // Привіт
const clamped = new Uint8Array([255]);
clamped[0]++;
console.log(clamped[0]);                          // 0: overflow wraps around
```

To let a user download something: `URL.createObjectURL(blob)`, put it into the `href` of a link with `download`, and afterwards `URL.revokeObjectURL` so that memory doesn't leak.
