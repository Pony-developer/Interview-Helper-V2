## Constraints with extends

Inside a generic function, `T` could be anything, so you can't use any of its members. A **constraint** says what `T` must at least have:

```ts
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

longest("tea", "coffee");    // string
longest([1, 2], [1, 2, 3]);  // number[]
longest(10, 20);             // error: number has no 'length'
```

The result is still `T`, the exact type passed in, not just `{ length: number }`.

## keyof

`keyof T` is the union of the keys of `T`:

```ts
type User = { id: number; name: string; email: string };
type UserKey = keyof User; // "id" | "name" | "email"
```

Combined with a constraint, it makes safe property access:

```ts
function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user: User = { id: 1, name: "Ann", email: "ann@contoso.com" };
getProp(user, "name");   // string
getProp(user, "id");     // number
getProp(user, "phone");  // error: '"phone"' is not assignable to 'keyof User'
```

`T[K]` is an **indexed access type**: the type of property `K` of `T`.

## Sorting by any key

```ts
function sortBy<T, K extends keyof T>(items: readonly T[], key: K): T[] {
  return [...items].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));
}
sortBy(users, "name");
```

## Default type parameters

```ts
type Paged<T = unknown> = { items: T[]; total: number };

const anything: Paged = { items: [], total: 0 };          // T = unknown
const users: Paged<User> = { items: [], total: 0 };
```

## Constraints on classes

```ts
interface HasId { id: string }

class Store<T extends HasId> {
  #byId = new Map<string, T>();
  add(item: T) {
    this.#byId.set(item.id, item); // allowed: T has id
  }
}
```

## const type parameters

Since TypeScript 5.0, `const T` infers the narrowest type, as if the caller wrote `as const`:

```ts
function routes<const T extends readonly string[]>(paths: T): T {
  return paths;
}
const r = routes(["/home", "/about"]); // readonly ["/home", "/about"], not string[]
```

## Reading generic signatures

Library types can look scary. Read them left to right: "for any `T` that has an `id`, and any `K` that is a key of `T`, this takes … and returns …". Each part says how the types are connected.
