## Numeric enums

```ts
enum Direction {
  Up,      // 0
  Down,    // 1
  Left,    // 2
  Right,   // 3
}

enum HttpStatus {
  Ok = 200,
  NotFound = 404,
  ServerError = 500,
}

let d: Direction = Direction.Up;
```

Members without a value count up from the previous one. Unlike most of TypeScript, an enum is **not erased**: it compiles to a real object.

```js
var Direction;
(function (Direction) {
  Direction[Direction["Up"] = 0] = "Up";
  // ...
})(Direction || (Direction = {}));
```

That line builds a **reverse mapping**: `Direction.Up` is `0` and `Direction[0]` is `"Up"`. Handy for logging, but `Object.keys(Direction)` returns the numbers too: `["0", "1", "2", "3", "Up", "Down", "Left", "Right"]`.

A trap: a numeric enum accepts any `number` value. Since TypeScript 5.0 a literal that isn't a member is rejected (`let d: Direction = 42` is an error), but `const n: number = 42; const d: Direction = n;` still compiles.

## String enums

```ts
enum Status {
  Draft = "draft",
  Active = "active",
  Closed = "closed",
}
```

String enums have no reverse mapping, their values are readable in logs and JSON, and only members are accepted: a plain `"draft"` is **not** a `Status`, you must write `Status.Draft`.

## const enums

`const enum` is inlined at compile time and leaves no object behind:

```ts
const enum Color { Red, Green }
const c = Color.Green; // compiles to: const c = 1
```

They break with tools that compile one file at a time (Babel, esbuild, `isolatedModules`), so most projects avoid them.

## The alternatives

Many teams don't use enums at all. A union of literals gives the same safety with zero runtime code:

```ts
type Status = "draft" | "active" | "closed";
```

When you also need the values at run time, use an object `as const`:

```ts
const Status = {
  Draft: "draft",
  Active: "active",
  Closed: "closed",
} as const;
type Status = (typeof Status)[keyof typeof Status]; // "draft" | "active" | "closed"

function close(s: Status) { /* ... */ }
close(Status.Closed);   // ok
close("closed");        // also ok: it's just a string literal
```

| | `enum` | union of literals | object `as const` |
| --- | --- | --- | --- |
| Runtime object | yes | no | yes |
| Plain string accepted | no (string enum) | yes | yes |
| Works with type stripping | no | yes | yes |
| Iterating the values | awkward for numeric | no | `Object.values` |

## When enums are fine

Enums are common in older codebases, in Angular projects and in generated code (for example, option sets generated from Dataverse metadata). Read them without fear; in new code, prefer unions or `as const` objects unless the team's style says otherwise.
