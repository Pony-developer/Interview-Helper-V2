## One fact, one place

Bugs often hide where the same fact is written twice: a route string in the router and again in a link, an API response type next to the validation schema, the list of event names in the emitter and in the handlers. When one copy changes, the other doesn't. The TypeScript answer is to write the fact **once**, as a value, and derive the types from it.

## Routes

Keep the route table as a value and let template literal types read the parameters out of it:

```ts
const routes = {
  accounts: "/accounts",
  account: "/accounts/:accountId",
  contact: "/accounts/:accountId/contacts/:contactId",
} as const;

type ParamNames<P extends string> =
  P extends `${string}:${infer Name}/${infer Rest}` ? Name | ParamNames<Rest>
  : P extends `${string}:${infer Name}` ? Name
  : never;

type RouteName = keyof typeof routes;
type Params<R extends RouteName> = { [K in ParamNames<(typeof routes)[R]>]: string };

declare function link<R extends RouteName>(route: R, params: Params<R>): string;

link("contact", { accountId: "A-1", contactId: "C-7" }); // ok
link("account", { id: "A-1" });                          // error: needs accountId
```

Rename `:accountId` in the table and every call that passes the old name stops compiling.

## Config with satisfies

For lookup tables and config, `satisfies` checks the value against a type **without widening it**:

```ts
type Theme = { primary: string; radius: number };

const themes = {
  light: { primary: "#0f6cbd", radius: 4 },
  dark: { primary: "#2886de", radius: 4 },
} satisfies Record<string, Theme>;

themes.light.primary;   // ok
themes.sepia;           // error: the keys are still known
type ThemeName = keyof typeof themes; // "light" | "dark"
```

With `const themes: Record<string, Theme>` the keys would be lost and `themes.sepia` would compile.

## API contracts

Describe the API as one type, and let a small generic client read it:

```ts
type Api = {
  "GET /contacts/:id": { response: Contact };
  "POST /contacts": { body: NewContact; response: Contact };
  "DELETE /contacts/:id": { response: void };
};

declare function call<E extends keyof Api>(
  endpoint: E,
  ...args: Api[E] extends { body: infer B } ? [body: B] : []
): Promise<Api[E]["response"]>;

const c = await call("GET /contacts/:id");             // Contact
await call("POST /contacts", { firstName: "Ann" });    // body is checked
```

When the server and the client share a repository, put this type in a shared package. When they don't, generate it: OpenAPI generators (such as `openapi-typescript`) turn the server's spec into exactly this kind of type, and tRPC or GraphQL code generators do the same for their protocols.

## Schemas as the source

Types vanish at run time, so data from outside still needs a check. Schema libraries let the check and the type come from one definition:

```ts
import { z } from "zod";

const ContactSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  phone: z.string().optional(),
});
type Contact = z.infer<typeof ContactSchema>; // derived, never written by hand

const contact = ContactSchema.parse(await res.json()); // Contact, or a thrown ZodError
```

## Helpers for better inference

Two newer features help generic APIs like these infer what you mean:

- **const type parameters** (TypeScript 5.0): `function defineRoutes<const T>(routes: T)` infers `T` as if the caller had written `as const`, so literal strings stay literal;
- **`NoInfer<T>`** (TypeScript 5.4): marks a parameter that must not influence inference. In `function select<T extends string>(options: T[], initial: NoInfer<T>)`, `T` comes from `options` only, so `select(["a", "b"], "c")` is an error rather than silently widening `T` to `"a" | "b" | "c"`.
