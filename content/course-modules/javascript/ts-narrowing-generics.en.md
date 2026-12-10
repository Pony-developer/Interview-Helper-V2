## Narrowing: the compiler follows your checks

```ts
function show(value: string | number | null) {
  if (value === null) return "nothing";
  if (typeof value === "string") return value.toUpperCase(); // here it's a string
  return value.toFixed(2);                                   // only a number is left
}
```

`typeof`, `instanceof`, `in`, `===` and `Array.isArray` all narrow. Your own check is a function with the result `x is Type`:

```ts
const isUser = (x: unknown): x is User =>
  typeof x === "object" && x !== null && "name" in x;
```

## Discriminated unions: the best trick in TypeScript

Describe the variants as objects with one common field:

```ts
type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: string[] };

function view(s: State): string {
  switch (s.status) {
    case "loading": return "...";
    case "error": return s.message;        // message exists only here
    case "ready": return s.items.join();
    default: return assertNever(s);        // a new variant → an error right here
  }
}
function assertNever(x: never): never {
  throw new Error(`Unexpected: ${JSON.stringify(x)}`);
}
```

Compare with `{ loading: boolean; error?: string; items?: string[] }`: that allows nonsense such as "loading and error at once". Make impossible states impossible to write.

The same idea works in plain JavaScript too: one field with the name of the variant and one `switch`.

## Generics: a type as a parameter

```ts
function first<T>(list: T[]): T | undefined {
  return list[0];
}
const n = first([1, 2]);      // number | undefined
const s = first(["a"]);       // string | undefined
```

`T` means "whatever it is, the same here and there". A limit: `<T extends { id: number }>`.

## Handy ready-made types

| Type | What it does |
| --- | --- |
| `Partial<User>` | all fields optional |
| `Pick<User, "name">`, `Omit<User, "id">` | some fields |
| `Record<string, number>` | a dictionary |
| `ReturnType<typeof fn>` | what a function returns |
| `keyof User` | `"name" \| "age" \| "id"` |

## How to move a project

Add `tsconfig.json` with `allowJs`, rename files one by one from the simplest, and turn on `strict`. No need to do it all in a day: JavaScript and TypeScript live side by side.
