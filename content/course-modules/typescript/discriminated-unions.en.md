## One field decides

A **discriminated union** is a union of object types that share one property, the **discriminant**, with a different literal type in each member:

```ts
type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "rect"; width: number; height: number }
  | { kind: "triangle"; base: number; height: number };

function area(s: Shape): number {
  switch (s.kind) {
    case "circle":
      return Math.PI * s.radius ** 2;  // s is the circle here
    case "rect":
      return s.width * s.height;
    case "triangle":
      return (s.base * s.height) / 2;
  }
}
```

Checking `s.kind` narrows the whole object. It's the most useful pattern in everyday TypeScript: API responses, Redux actions, form events, the states of a screen.

## Make impossible states impossible

Compare two ways to describe loading data:

```ts
// Easy to get wrong: what does { loading: true, error: "x", data: [...] } mean?
type Bad = { loading: boolean; error?: string; data?: Item[] };

// Each state carries exactly what it needs
type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: Item[] };
```

With the second type, `state.data` is available only after `state.status === "ready"`.

## Exhaustive checks with never

What if someone adds `{ kind: "square"; side: number }` to `Shape`? Let the compiler find every `switch` that forgot it:

```ts
function assertNever(value: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(value)}`);
}

function area(s: Shape): number {
  switch (s.kind) {
    case "circle": return Math.PI * s.radius ** 2;
    case "rect": return s.width * s.height;
    case "triangle": return (s.base * s.height) / 2;
    default: return assertNever(s); // error here if a case is missing: 'square' isn't 'never'
  }
}
```

After all cases are handled, the type of `s` in `default` is `never`. A forgotten case leaves a real type there, and the call doesn't compile. At run time the function also throws for data that broke the rules.

## Discriminants that aren't strings

Any literal type works: `true`/`false`, numbers, even `undefined`:

```ts
type Result<T> = { ok: true; value: T } | { ok: false; error: string };

function show(r: Result<number>) {
  if (r.ok) console.log(r.value);
  else console.error(r.error);
}
```

## Destructuring keeps the link

Since TypeScript 4.6, destructured discriminants still narrow:

```ts
function handle({ kind, ...rest }: Shape) { /* checking kind narrows rest */ }
```
