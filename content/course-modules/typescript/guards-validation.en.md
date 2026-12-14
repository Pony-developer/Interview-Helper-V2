Types protect you only inside the program. Everything that comes **from outside** is unchecked: HTTP responses, `JSON.parse`, `localStorage`, URL parameters, form fields, messages from an iframe, the Dynamics 365 Web API. Treat it as `unknown` and check it once, at the border. After that, the rest of the code can trust the types.

## as is not a check

```ts
const user = (await res.json()) as User; // the compiler believes you; nothing is checked
user.name.toUpperCase();                 // crashes if the API sent { fullName: ... }
```

## Type guards

A function returning `value is T` checks a value and narrows its type:

```ts
type Contact = { id: string; email: string; age?: number };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isContact(value: unknown): value is Contact {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.email === "string" &&
    (value.age === undefined || typeof value.age === "number")
  );
}

const data: unknown = JSON.parse(text);
if (isContact(data)) data.email; // Contact
```

## Assertion functions

When the only sensible reaction to bad data is to stop, use `asserts`:

```ts
function assertContact(value: unknown): asserts value is Contact {
  if (!isContact(value)) throw new Error("Invalid contact payload");
}

const data: unknown = await res.json();
assertContact(data);
data.email; // Contact from here on
```

An assertion function must be called through a name with an explicit type (a function declaration or a typed `const`), not an inferred arrow.

## Validation libraries

Hand-written guards are fine for a few types. For many, use a schema library such as **Zod**, Valibot or ArkType: the schema checks at run time **and** produces the type, so they never drift apart.

```ts
import { z } from "zod";

const Contact = z.object({ id: z.string(), email: z.string().email(), age: z.number().optional() });
type Contact = z.infer<typeof Contact>;

const result = Contact.safeParse(await res.json());
if (!result.success) console.error(result.error.issues);
else save(result.data); // Contact
```

## Branded types

Structural typing lets any `string` go where another `string` is expected. A **brand** makes look-alike values incompatible:

```ts
type Brand<T, B extends string> = T & { readonly __brand: B };
type AccountId = Brand<string, "AccountId">;
type ContactId = Brand<string, "ContactId">;

function asAccountId(value: string): AccountId {
  if (!/^[0-9a-f-]{36}$/i.test(value)) throw new Error(`Not an id: ${value}`);
  return value as AccountId;   // the only place where the cast happens
}

function loadAccount(id: AccountId) { /* ... */ }

loadAccount(contactId);          // error: ContactId isn't AccountId
loadAccount("some text");        // error: a plain string isn't AccountId
loadAccount(asAccountId(input)); // ok: checked once
```

The brand exists only in types; at run time the value is still a plain string. The function that creates it is the one place that checks.

## satisfies for your own constants

For values you write yourself, `satisfies` checks the shape while keeping the precise type:

```ts
const columns = {
  name: { label: "Name", width: 200 },
  revenue: { label: "Revenue", width: 120 },
} satisfies Record<string, { label: string; width: number }>;
```
