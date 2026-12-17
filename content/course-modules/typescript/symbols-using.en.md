## Symbols as keys

A symbol is a unique value that can be a property key and never collides with a string key. When you declare one with `const`, TypeScript gives it its own type, `unique symbol`, so it can appear in object types:

```ts
const internalId = Symbol("internalId"); // typeof internalId: unique symbol

type Tracked = { name: string; [internalId]: number };

const c: Tracked = { name: "Ann", [internalId]: 42 };
c[internalId]; // number
Object.keys(c); // ["name"]: symbols are skipped by keys, JSON and for...in
```

That makes symbols handy for metadata that must not leak into serialised data. `Symbol("x")` creates a new symbol every time; `Symbol.for("x")` returns the same one from a global registry.

## Well-known symbols

The language looks for some symbols on your objects to customise behaviour:

| Symbol | Used by |
| --- | --- |
| `Symbol.iterator` | `for...of`, spread, `Array.from` |
| `Symbol.asyncIterator` | `for await` |
| `Symbol.toPrimitive` | conversion to a number or string |
| `Symbol.toStringTag` | `Object.prototype.toString` (`[object Money]`) |
| `Symbol.dispose`, `Symbol.asyncDispose` | `using`, `await using` |

```ts
class Range implements Iterable<number> {
  constructor(private from: number, private to: number) {}
  *[Symbol.iterator]() {
    for (let i = this.from; i <= this.to; i++) yield i;
  }
}
[...new Range(1, 3)]; // [1, 2, 3]
```

## Explicit resource management: using

Connections, file handles, locks, subscriptions and timers all need cleanup, and `try/finally` is easy to forget. TypeScript 5.2 supports the `using` declaration: when the enclosing block ends, however it ends, the runtime calls the value's `[Symbol.dispose]()`:

```ts
class Connection implements Disposable {
  constructor(readonly url: string) { console.log("open", url); }
  query(sql: string) { /* ... */ }
  [Symbol.dispose]() { console.log("close", this.url); }
}

function report() {
  using conn = new Connection("db://crm");
  conn.query("select ...");
  if (Math.random() > 0.5) throw new Error("failed");
  return "done";
} // "close db://crm" is printed on return AND on throw
```

Several `using` declarations in one block are disposed in **reverse** order, like nested `try/finally`. For async cleanup, implement `AsyncDisposable` (`[Symbol.asyncDispose](): Promise<void>`) and write `await using`.

`DisposableStack` and `AsyncDisposableStack` collect cleanups that aren't objects of your own:

```ts
using stack = new DisposableStack();
const timer = setInterval(poll, 1000);
stack.defer(() => clearInterval(timer));
const off = bus.on("saved", refresh);
stack.defer(off);
```

## Setting it up

`using` compiles with `target` below `ESNext` (TypeScript adds a small helper), but you need the types and a runtime symbol:

- add `"esnext.disposable"` (or `"ESNext"`) to `lib`;
- the runtime must have `Symbol.dispose`: recent Node.js and Chromium-based browsers do; elsewhere load a polyfill such as `core-js`, or define the symbol before any class uses it.

Libraries are starting to return disposables (database clients, test fakes, locks); even where they don't, a small wrapper class with `[Symbol.dispose]` turns "remember to close it" into something the language enforces.
