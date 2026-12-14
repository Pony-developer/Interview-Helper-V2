## Primitive types

```ts
let title: string = "Report";
let count: number = 3;          // integers and floats alike
let done: boolean = false;
let big: bigint = 10n;
let key: symbol = Symbol("id");
let nothing: null = null;
let missing: undefined = undefined;
```

Write the types in lower case. `String`, `Number` and `Boolean` are the wrapper objects, not the types you want.

## Inference: let the compiler work

You rarely need to write the types of variables:

```ts
let total = 0;           // number
const name = "Ann";      // "Ann": a const can never change, so its type is the literal
const prices = [10, 20]; // number[]
const user = { id: 1, name: "Ann" }; // { id: number; name: string }
```

Annotate where the compiler can't guess or where the type is a contract:

- **function parameters**: nobody knows what will be passed in;
- **empty collections**: `const ids: number[] = []`;
- **public function results**, so a change inside doesn't silently change the API.

## Arrays and tuples

```ts
const tags: string[] = ["ts", "js"];
const scores: Array<number> = [1, 2];       // the same thing, generic syntax
const point: [number, number] = [10, 20];   // tuple: fixed length, a type per position
const entry: [key: string, value: number] = ["age", 30]; // labels only document
const list: readonly string[] = tags;        // no push, no assignment by index
```

## Literal and union types

A **literal type** is one exact value. A **union** `A | B` is "one of these":

```ts
type Direction = "up" | "down" | "left" | "right";
type Id = number | string;

let move: Direction = "up";
move = "forward"; // error
```

Unions of string literals replace most enums in TypeScript code.

## Object types

```ts
type Product = {
  readonly sku: string;  // can't be reassigned
  name: string;
  price: number;
  discount?: number;     // optional: number | undefined
};
```

## The special types

| Type | When to use |
| --- | --- |
| `any` | switches checking off for this value, and everything it touches. Avoid |
| `unknown` | "some value": you must narrow it before use. Use for untrusted input |
| `void` | a function returns nothing useful |
| `never` | no value is possible: a function that always throws, an impossible branch |

```ts
function parse(json: string): unknown {
  return JSON.parse(json);
}
const data = parse("{}");
data.name;               // error: 'data' is of type 'unknown'
if (typeof data === "object" && data !== null && "name" in data) {
  console.log(data.name); // allowed after the checks
}
```

## null and undefined

With `strictNullChecks`, a `string` can't be `null`. Say it explicitly and the compiler makes you handle it:

```ts
function find(id: number): string | undefined { /* ... */ }
const name = find(1);
name.length;            // error: 'name' is possibly 'undefined'
name?.length;           // ok: undefined if name is undefined
(name ?? "guest").length;
```
