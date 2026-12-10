**Node.js** is the V8 engine from Chrome plus a set of modules for files, network and processes. There is no `document` and no `window`, but there is access to the computer.

## The first program

```js
// app.js (with "type": "module" in package.json)
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const file = path.join(import.meta.dirname, "notes.txt");
const text = await readFile(file, "utf8");
await writeFile("copy.txt", text.toUpperCase());
console.log(process.argv.slice(2), process.env.NODE_ENV);
```

| Module | What for |
| --- | --- |
| `node:fs/promises` | files |
| `node:path` | paths (Windows and Linux differ) |
| `node:http` | servers |
| `node:crypto` | hashes, random values |
| `node:test` | built-in tests |
| `process` | arguments, environment, exit code |

## Settings and secrets

Passwords and keys don't belong in code. They are passed by **environment variables**: `process.env.DB_URL`. Locally they are kept in a `.env` file which is listed in `.gitignore`. All values are strings: `process.env.DEBUG === "false"` is a truthy string!

## Three ways to read a file

```js
fs.readFileSync("a.txt");             // blocks everything: fine in scripts, bad in servers
fs.readFile("a.txt", (err, data) => {}); // the old style, with a callback
await fs.promises.readFile("a.txt");  // the modern one
```

A server handles all its users in **one thread**. While `readFileSync` or a heavy loop is running, everybody else waits. This is the main rule of Node: **don't block the event loop**.

## How one thread serves thousands

Waiting (disk, network, database) is done by the operating system and a small pool of threads; JavaScript only reacts when data is ready. So Node is excellent for services that mostly wait and poor for long calculations. Those go to `worker_threads` or to a different service.

## The order of callbacks in Node

After the current code: first `process.nextTick`, then promises, then timers and I/O, and `setImmediate` right after the I/O phase. `nextTick` is even more urgent than promises, so don't overuse it.
