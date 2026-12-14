TypeScript ships with generic helper types that transform other types. They save you from repeating a type with small changes.

## Changing properties

| Utility | Result |
| --- | --- |
| `Partial<T>` | every property optional |
| `Required<T>` | every property required |
| `Readonly<T>` | every property `readonly` (shallow) |
| `Pick<T, K>` | only the keys `K` |
| `Omit<T, K>` | every key except `K` |
| `Record<K, V>` | an object with keys `K` and values `V` |

```ts
type Contact = { id: string; name: string; email: string; phone?: string };

type ContactUpdate = Partial<Omit<Contact, "id">>;     // what a PATCH request may send
type ContactCard = Pick<Contact, "name" | "email">;    // what a list shows
type ContactsById = Record<string, Contact>;
type StatusLabels = Record<"draft" | "active", string>; // must have both keys
```

`Omit<T, K>` doesn't check that `K` is a real key: `Omit<Contact, "emial">` silently keeps everything. Many teams add a strict version: `type StrictOmit<T, K extends keyof T> = Omit<T, K>`.

## Working with unions

| Utility | Result |
| --- | --- |
| `Exclude<U, X>` | members of `U` not assignable to `X` |
| `Extract<U, X>` | members of `U` assignable to `X` |
| `NonNullable<T>` | `T` without `null` and `undefined` |

```ts
type Status = "draft" | "active" | "closed" | null;
type OpenStatus = Exclude<Status, "closed" | null>;  // "draft" | "active"
type Defined = NonNullable<Status>;                  // "draft" | "active" | "closed"

type Event = { type: "click"; x: number } | { type: "key"; key: string };
type ClickEvent = Extract<Event, { type: "click" }>;
```

## Working with functions

| Utility | Result |
| --- | --- |
| `ReturnType<F>` | the return type of a function type |
| `Parameters<F>` | its parameter types as a tuple |
| `Awaited<T>` | what `await` gives for `T` |
| `InstanceType<C>` | the instance type of a constructor |

```ts
async function loadAccount(id: string, withContacts = false) {
  return { id, name: "Contoso", contacts: withContacts ? [] : undefined };
}

type Args = Parameters<typeof loadAccount>;               // [id: string, withContacts?: boolean]
type Account = Awaited<ReturnType<typeof loadAccount>>;   // the object, not the Promise
```

This is handy with libraries that don't export their types: derive them from the functions.

## String helpers

`Uppercase<S>`, `Lowercase<S>`, `Capitalize<S>` and `Uncapitalize<S>` change string literal types: `Capitalize<"save">` is `"Save"`.

## Combining them

Utility types nest. Read from the inside out:

```ts
type NewContact = Omit<Contact, "id"> & Partial<Pick<Contact, "id">>;
// everything except id, plus an optional id
```

If a combination needs a comment to be understood, give it a name with `type`. A named type also produces readable error messages.
