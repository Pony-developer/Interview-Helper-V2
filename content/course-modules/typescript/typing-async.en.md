## Promise<T>

A promise is generic in the value it resolves with:

```ts
const ready: Promise<void> = new Promise((resolve) => setTimeout(resolve, 100));
const answer: Promise<number> = Promise.resolve(42);

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
```

`new Promise<T>(...)` needs the type argument when nothing else tells the compiler what `resolve` takes.

## async functions

An `async` function always returns a promise. Write the type of what you return, wrapped in `Promise`:

```ts
async function loadContact(id: string): Promise<Contact> {
  const res = await fetch(`/api/contacts/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as Contact;   // json() returns Promise<any>: be honest about it
}

const c = await loadContact("1"); // Contact
```

`res.json()` returns `Promise<any>`. The cast is a promise to the compiler, not a check; at the borders of the program validate the data (see the module on safety at run time).

## A typed fetch helper

```ts
async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`${init?.method ?? "GET"} ${url}: HTTP ${res.status}`);
  return (await res.json()) as T;
}

const accounts = await getJson<Account[]>("/api/accounts");
```

## Combinators keep the types

```ts
const [user, orders] = await Promise.all([loadUser(id), loadOrders(id)]);
// user: User, orders: Order[]: Promise.all on a tuple gives a tuple

const results = await Promise.allSettled([loadUser(id), loadOrders(id)]);
for (const r of results) {
  if (r.status === "fulfilled") console.log(r.value);
  else console.error(r.reason);   // reason: any
}

const first = await Promise.race([loadUser(id), timeout(5000)]);
```

`allSettled` returns a discriminated union on `status`: narrowing gives you `value` or `reason`.

## Awaited

`Awaited<T>` is what `await` gives: it unwraps nested promises.

```ts
type A = Awaited<Promise<Promise<number>>>; // number
type Data = Awaited<ReturnType<typeof loadContact>>; // Contact
```

## Callbacks to promises

Old APIs take callbacks. Wrap them once, typed:

```ts
function readSetting(key: string): Promise<string | null> {
  return new Promise((resolve, reject) => {
    legacyApi.get(key, (err: Error | null, value?: string) => {
      if (err) reject(err);
      else resolve(value ?? null);
    });
  });
}
```

## Floating promises

Calling an async function without `await`, `return` or `.catch()` loses its errors and its timing:

```ts
async function onSave() {
  save();          // bug: the function finishes before saving, errors become unhandled rejections
  await save();    // correct
  void track();    // deliberate fire-and-forget, marked with 'void'
}
```

The compiler doesn't flag this; the `@typescript-eslint/no-floating-promises` lint rule does. Turn it on.
