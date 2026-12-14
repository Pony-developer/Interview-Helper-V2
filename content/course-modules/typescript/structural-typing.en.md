## Shapes, not names

TypeScript compares types by their **structure**. If a value has every property a type requires, it fits, whatever it is called:

```ts
interface Named {
  name: string;
}

class Cat {
  constructor(public name: string, public lives = 9) {}
}

const user = { name: "Ann", age: 30 };

function hello(x: Named) {
  return `Hello, ${x.name}`;
}
hello(user);          // ok: extra 'age' is fine for a variable
hello(new Cat("Tom")); // ok: Cat has a name
```

This is different from C# or Java, where a class must declare that it implements an interface. In TypeScript `implements` is only a check that the class fits; the class would fit anyway.

## Extending interfaces

```ts
interface Entity {
  readonly id: string;
  createdOn: Date;
}

interface Contact extends Entity {
  firstName: string;
  lastName: string;
}

interface Customer extends Contact, Auditable {} // several at once
```

A property may be redeclared in the child only with a compatible (narrower) type.

## Intersections

`A & B` has everything of `A` and everything of `B`:

```ts
type WithTimestamps = { createdOn: Date; modifiedOn: Date };
type Account = { id: string; name: string } & WithTimestamps;
```

`extends` and `&` mostly give the same result. `extends` reports a conflict between properties as an error at the declaration; `&` silently produces `never` for the conflicting property.

## Assignability in one rule

`B` is assignable to `A` when `B` has **at least** what `A` requires, with compatible types. So a type with more properties is a **subtype** of one with fewer:

```ts
type Animal = { name: string };
type Dog = { name: string; bark(): void };

let a: Animal = { name: "Rex", bark() {} } as Dog; // ok
let d: Dog = { name: "Rex" };                      // error: 'bark' is missing
```

## Object, object and {}

| Type | Accepts |
| --- | --- |
| `object` | any non-primitive: objects, arrays, functions |
| `{}` | anything except `null` and `undefined`, even `5` and `"text"` |
| `Object` | practically the same as `{}`; don't use it |
| `Record<string, unknown>` | a plain object with string keys: often what you actually mean |

## When nominal types are needed

Sometimes two types with the same shape must not mix, for example a contact id and an account id, both strings. TypeScript has no nominal types, but a **brand** imitates them; you'll build one in the module on safety at run time.
