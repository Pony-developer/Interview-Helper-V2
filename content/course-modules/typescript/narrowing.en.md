A union type `A | B` lets a value be one of several things. Before using what only `A` has, you must **narrow** it: write a check the compiler understands. Inside the checked branch the type is smaller.

## typeof

```ts
function pad(value: string | number) {
  if (typeof value === "number") {
    return value.toFixed(2);     // number here
  }
  return value.padStart(8);      // string here: the number case has returned
}
```

`typeof` gives `"string"`, `"number"`, `"bigint"`, `"boolean"`, `"symbol"`, `"undefined"`, `"function"` and `"object"`. Remember that `typeof null === "object"`.

## Truthiness and equality

```ts
function greet(name: string | null | undefined) {
  if (!name) return "Hello, guest";   // careful: "" is falsy too
  return `Hello, ${name}`;            // string
}

function same(a: string | number, b: string | boolean) {
  if (a === b) {
    a.toUpperCase();                   // both must be string
  }
}

if (value != null) { /* removes both null and undefined */ }
```

## in and instanceof

```ts
type Fish = { swim(): void };
type Bird = { fly(): void };

function move(pet: Fish | Bird) {
  if ("swim" in pet) pet.swim();       // Fish
  else pet.fly();                      // Bird
}

function message(e: Error | string) {
  return e instanceof Error ? e.message : e;
}
```

`instanceof` works only with classes: there is no interface at run time to compare with.

## Type predicates

Wrap a check you repeat in a function whose return type is `value is T`:

```ts
function isString(value: unknown): value is string {
  return typeof value === "string";
}

const raw: unknown[] = ["a", 1, "b"];
const words = raw.filter(isString); // string[]
```

The compiler trusts the predicate. If the check inside is wrong, the types will be wrong too.

Since TypeScript 5.5, simple arrow functions infer the predicate themselves: `raw.filter((x) => typeof x === "string")` is already `string[]`.

## Control flow analysis

The compiler follows `return`, `throw`, `break` and assignments:

```ts
let id: string | number = getId();
id = String(id);   // from here on: string
id.toUpperCase();
```

Narrowing is lost when the compiler can't be sure the value hasn't changed, for example inside a callback that runs later:

```ts
let user: User | null = load();
if (user) {
  setTimeout(() => user.name); // error: user is reassigned below, so it may be null when the callback runs
}
user = null;
```

Since TypeScript 5.4 the narrowing is kept in callbacks created after the last assignment, so this error appears only when the variable changes later. Copy the value into a `const` to keep the narrowing in any case.
