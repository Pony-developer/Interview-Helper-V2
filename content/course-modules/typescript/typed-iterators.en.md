## The iteration interfaces

JavaScript's `for...of`, spread and destructuring all work through one protocol. TypeScript describes it with three interfaces:

| Type | What it has | Example |
| --- | --- | --- |
| `Iterable<T>` | a `[Symbol.iterator]()` method that returns an iterator | arrays, strings, `Map`, `Set`, generators |
| `Iterator<T, TReturn, TNext>` | `next()`, which returns `{ done, value }` | what `[Symbol.iterator]()` returns |
| `IterableIterator<T>` | both at once | `map.entries()`, every generator |

For parameters, ask for the least you need. A function that only loops should take `Iterable<T>`, so callers can pass an array, a `Set`, a string or a generator:

```ts
function sum(values: Iterable<number>): number {
  let total = 0;
  for (const v of values) total += v;
  return total;
}
sum([1, 2, 3]);
sum(new Set([4, 5]));
```

Ask for `readonly T[]` instead when you need indexes or `length`.

## Generators

A generator function returns a `Generator<T, TReturn, TNext>`:

- `T`: what `yield` produces;
- `TReturn`: what `return` produces (the final `{ done: true, value }`);
- `TNext`: what the caller passes to `next(value)`, which becomes the value of the `yield` expression.

```ts
function* ids(prefix: string): Generator<string, void, undefined> {
  let n = 1;
  while (true) yield `${prefix}-${n++}`;
}

const gen = ids("INV");
gen.next().value; // "INV-1"
```

Most of the time you can leave the return type out and let TypeScript infer it. Write it when the generator is part of a public API, or when you use `TNext`:

```ts
function* dialog(): Generator<string, number, string> {
  const name = yield "What's your name?";  // name: string
  const city = yield `Hi ${name}, where do you live?`;
  return name.length + city.length;
}
```

`yield*` delegates to another iterable and produces its values one by one.

## Async iteration

Async generators (`async function*`) return `AsyncGenerator<T, TReturn, TNext>` and are consumed with `for await`:

```ts
async function* pages(url: string): AsyncGenerator<Contact[]> {
  let next: string | undefined = url;
  while (next) {
    const res = await fetch(next);
    const body: { value: Contact[]; nextLink?: string } = await res.json();
    yield body.value;
    next = body.nextLink;
  }
}

for await (const page of pages("/api/contacts")) render(page);
```

Paging through OData or Dataverse results (`@odata.nextLink`), reading a stream chunk by chunk or polling a queue all fit this shape. `for await` also accepts a plain iterable of promises.

## Laziness and early exit

Generators do no work until someone asks for the next value. When a consumer leaves a `for...of` or `for await` loop early (`break`, `return` or an exception), the runtime calls the iterator's `return()` method: the generator stops, its `finally` blocks run, and no further pages are fetched. That's why "take the first 10 contacts" over a paged generator fetches only the pages it needs.

## Iterator helpers

Newer runtimes add methods to iterators themselves: `map`, `filter`, `take`, `drop`, `flatMap`, `reduce`, `toArray` and `Iterator.from`. With `lib: ["ESNext"]` (TypeScript 5.6+) they are typed, and generators return the `IteratorObject` type that carries them:

```ts
const firstThree = ids("INV").take(3).toArray(); // string[]
```

Check that your target browsers support them before relying on them in production.
