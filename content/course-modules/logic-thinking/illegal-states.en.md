## Types as propositions

You can check a condition everywhere, or you can arrange things so that it can't be broken. The second is the better kind of logic. The slogan is: **make illegal states unrepresentable**.

```ts
type Request = {
  isLoading: boolean;
  error?: string;
  data?: User[];
};
```

How many situations can this type describe? 2 · 2 · 2 = 8 (each optional field is there or not). How many make sense? Four: not started, loading, failed, done. The other four, such as "loading, with an error and data", are lies waiting to be stored.

```ts
type Request =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "failed"; error: string }
  | { status: "done"; data: User[] };
```

Now there are exactly four. `error` exists only when something failed; nobody can read `data` before checking `status`; and no `if (!isLoading && !error && data)` is needed.

## Counting values

A useful bit of arithmetic, which gives **algebraic data types** their name:

| Type | Number of values |
|---|---|
| `boolean` | 2 |
| a record { a: A, b: B } | \|A\| **·** \|B\| ("and") |
| a union A \| B | \|A\| **+** \|B\| ("or") |
| `null` | 1 |
| `T \| null` | \|T\| + 1 |

A record is an "and", a union is an "or". If the count of possible values is much larger than the count of sensible ones, the type is too loose. The difference is the number of illegal states you'll have to exclude by hand, everywhere.

## Common repairs

**Two flags that exclude each other** → one enumeration.
`isDraft`, `isPublished` → `status: "draft" | "published"`.

**Two fields that are given together or not at all** → one optional object.
`lat?: number; lng?: number` → `position?: { lat: number; lng: number }`.

**One or the other** → a union.
`email?: string; phone?: string` "at least one is needed" → `contact: { email: string } | { phone: string } | { email: string; phone: string }`.

**Information that can be computed** → don't store it.
`items` and `itemCount` can disagree. If only one of them is stored, they can't. (If you keep both for speed, "count = number of items" becomes an invariant that every change must maintain.)

**A number with a unit** → a type of its own.
`setTimeout(5)`: seconds? A `Duration` or at least a name like `timeoutMs` answers that.

**A string that has been checked** → a type that says so.

```ts
type Email = string & { readonly brand: "Email" };
function parseEmail(s: string): Email | null { … }
```

Only `parseEmail` creates an `Email`. Each function that takes an `Email` can rely on the check having been done. *Parse, don't validate*: a validator returns "yes" and forgets why; a parser returns a value whose type is the evidence.

## Totality

A function from a record with 8 states has to do something for all 8. A function from a union of 4 has exactly four cases, and the compiler can check that none is missing:

```ts
function view(r: Request): string {
  switch (r.status) {
    case "idle": return "";
    case "loading": return "…";
    case "failed": return r.error;
    case "done": return `${r.data.length} users`;
    default: { const never: never = r; return never; }
  }
}
```

Add a fifth status, and the compiler shows you every place that has to think about it. It's proof by cases, checked by a machine.

## The same in a database

| Rule | How to make breaking it impossible |
|---|---|
| every order has a customer | `NOT NULL` + foreign key |
| one active subscription per user | a unique index on `user_id` where `active` |
| the end is after the start | `CHECK (ends_at > starts_at)` |
| shipped orders have a date | `CHECK ((status = 'shipped') = (shipped_at IS NOT NULL))` |

The last one is a biconditional: shipped ↔ has a date. Application code can be bypassed, by a script, a second service, or a hurried fix in the console. The constraint can't.

## How far to go

There's a price: more types, more conversion at the borders. It pays off for the core of a domain and for things that live long (a database schema). For a form that lives for a minute, a few flags may do. Ask: *how many places would have to remember this rule?* If it's more than two, put it into the type.

## Summary

- Count the values a type allows and the ones that make sense.
- Records multiply, unions add.
- Replace excluding flags by one status, pairs of optionals by one object, checked strings by their own type.
- What can't be written down can't go wrong.
