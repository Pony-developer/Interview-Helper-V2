TypeScript lets you compute new types from existing ones, so a change in one place flows everywhere. This lecture covers the building blocks.

## keyof

```ts
type Contact = { id: string; name: string; email: string };
type ContactField = keyof Contact; // "id" | "name" | "email"
```

For a type with an index signature, `keyof` gives the key type: `keyof Record<string, number>` is `string` (in fact `string | number`, since `obj[1]` is allowed).

## typeof in a type position

In an expression, `typeof x` is the JavaScript operator. In a **type**, it means "the type of this variable":

```ts
const defaults = { pageSize: 20, theme: "light", compact: false };
type Settings = typeof defaults; // { pageSize: number; theme: string; compact: boolean }

function setup(overrides: Partial<Settings>) { /* ... */ }
```

The value becomes the single source of truth; the type follows it.

## Indexed access types

`T[K]` reads the type of a property, just like `obj[key]` reads a value:

```ts
type Email = Contact["email"];          // string
type IdOrName = Contact["id" | "name"]; // string
type Item = Order["lines"][number];     // the element type of an array property
```

`[number]` on an array or tuple type gives the type of its elements.

## as const

`as const` asks for the narrowest type: literal values, `readonly` everywhere, tuples instead of arrays:

```ts
const STATUSES = ["draft", "active", "closed"] as const;
// readonly ["draft", "active", "closed"]

type Status = (typeof STATUSES)[number]; // "draft" | "active" | "closed"

function isStatus(value: string): value is Status {
  return (STATUSES as readonly string[]).includes(value);
}
```

One array now gives both the runtime list (for a dropdown or validation) and the type. Add `"archived"` to the array and the type updates by itself.

The same trick with an object:

```ts
const HTTP = { ok: 200, notFound: 404, serverError: 500 } as const;
type HttpCode = (typeof HTTP)[keyof typeof HTTP]; // 200 | 404 | 500
```

## satisfies

`satisfies` checks a value against a type **without** widening it to that type:

```ts
type Route = { path: string; auth: boolean };

const routes = {
  home: { path: "/", auth: false },
  admin: { path: "/admin", auth: true },
} satisfies Record<string, Route>;

routes.admin.path;  // still known: the keys are 'home' and 'admin'
routes.profile;     // error: no such key
```

With `const routes: Record<string, Route> = …`, `routes.profile` would be allowed and the specific keys lost. Use `satisfies` for configuration objects.
