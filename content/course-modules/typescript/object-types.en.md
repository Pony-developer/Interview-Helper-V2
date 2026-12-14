## Two ways to name an object type

```ts
type Point = { x: number; y: number };

interface User {
  id: number;
  name: string;
  email?: string;           // optional
  readonly createdAt: Date; // can't be reassigned
  greet(): string;          // method
}
```

For objects they are almost interchangeable. The differences:

| | `interface` | `type` |
| --- | --- | --- |
| Objects and classes to implement | yes | yes |
| Unions, tuples, primitives, mapped types | no | yes |
| Extending | `extends` | `&` (intersection) |
| Declaring twice | merges the declarations | error |

A common team rule: `interface` for object shapes that others may extend, `type` for everything else. Pick one style and stay consistent.

## Declaration merging

Two interfaces with the same name become one. Libraries use this so you can add fields:

```ts
interface Window {
  appVersion: string;
}
window.appVersion = "1.4.0"; // now known on the global Window
```

## Optional and readonly

`email?: string` means the property may be absent; reading it gives `string | undefined`. `readonly` forbids assignment to the property, but is **shallow**:

```ts
const order: { readonly items: string[] } = { items: [] };
order.items = [];        // error
order.items.push("tea"); // allowed: the array itself is mutable
```

Use `readonly string[]` (or `ReadonlyArray<string>`) when the array must not change either.

## Index signatures

When the keys aren't known in advance:

```ts
interface Scores {
  [player: string]: number;
}
const scores: Scores = { ann: 10, bob: 7 };
scores["eve"] = 3;
const x = scores["nobody"]; // type number, value undefined!
```

By default the compiler trusts that every key exists. Turn on `noUncheckedIndexedAccess` to get `number | undefined` for such reads. `Record<string, number>` is the same type written with a utility type.

Fixed properties can live next to an index signature if their types fit it:

```ts
interface Dictionary {
  [word: string]: string;
  language: string; // fine: a string
}
```

## Excess property checks

An object **literal** assigned straight to a type may not have unknown properties:

```ts
type Options = { color?: string; width?: number };
const o: Options = { colour: "red" }; // error: did you mean 'color'?
```

This catches typos. The check applies only to fresh literals; a variable with extra fields is fine (see the next lecture).
