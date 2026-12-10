## A server without a framework

```js
import { createServer } from "node:http";

const server = createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (req.method === "GET" && url.pathname === "/api/time") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ now: Date.now() }));
  }
  res.writeHead(404).end("Not found");
});
server.listen(3000);
```

In practice a framework is used (Express, Fastify, Hono, NestJS): routes, middleware, body parsing and errors come ready.

```js
app.get("/users/:id", async (req, res) => {
  const user = await db.findUser(req.params.id);
  if (!user) return res.status(404).json({ error: "not found" });
  res.json(user);
});
```

## What a server must do

1. **Validate everything** that comes in: types, lengths, ranges.
2. Never build SQL out of strings: use parameters (`WHERE id = $1`).
3. Check rights on every request: "logged in" isn't the same as "may see this order".
4. Limit the size of a body and the rate of requests.
5. Answer with an honest status: 400 bad request, 401 log in, 403 forbidden, 404 not found, 500 our fault.
6. Write details of an error to the log, and not to the user.

## Streams: data in pieces

To send a 2 GB file, you don't need 2 GB of memory. A stream reads a piece, sends it, and reads the next:

```js
import { createReadStream, createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";

await pipeline(
  createReadStream("huge.log"),
  createGzip(),
  createWriteStream("huge.log.gz"),
);
```

`pipeline` closes everything if an error happens. It also handles **backpressure**: if the disk writes more slowly than the network reads, reading is paused, so memory doesn't overflow.

A text stream may be cut in the middle of a line. So lines are collected from pieces: add a piece to the "tail", split by `\n`, and keep the last incomplete part as the new tail. You will do it in the practice.

## A graceful stop

```js
process.on("SIGTERM", () => {
  server.close(() => process.exit(0)); // finish current requests, accept no new ones
});
```

Without this, every deployment breaks somebody's request halfway.
