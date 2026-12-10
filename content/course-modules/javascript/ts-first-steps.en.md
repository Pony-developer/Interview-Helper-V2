**TypeScript** is JavaScript plus type annotations. A compiler checks the types and then **erases** them: what runs in the browser is ordinary JavaScript.

```ts
function total(price: number, quantity: number): number {
  return price * quantity;
}
total("100", 2); // error in the editor: a string isn't a number
```

The mistake is found while you type, before anybody opens the page. In return you write a little more.

## Basic types

```ts
let name: string = "Ann";           // usually unnecessary: the type is inferred
const tags: string[] = ["a", "b"];
const pair: [string, number] = ["age", 30];      // tuple
let id: string | number = 7;                     // union: one or the other
let status: "draft" | "sent" = "draft";          // only these two words

type User = {
  name: string;
  age?: number;             // may be missing
  readonly id: number;      // can't be changed
};
```

Don't annotate what the compiler knows itself. Annotate **function parameters**, public results and empty collections.

## Four special types

| Type | Meaning |
| --- | --- |
| `any` | "switch the check off". Avoid it: it spreads like an infection |
| `unknown` | "I don't know yet": before using it, you must check |
| `void` | a function returns nothing useful |
| `never` | this can't happen |

## Types are structural

TypeScript compares the **shape**, not the name. Any object with the right fields fits:

```ts
type Named = { name: string };
const greet = (x: Named) => `Hi, ${x.name}`;
greet({ name: "Ann", age: 30 } as User); // fine: it has a name
```

## The main misunderstanding

Types don't exist at run time. Data from the network, a form or `JSON.parse` may be anything, whatever you wrote:

```ts
const user = (await res.json()) as User; // a promise to the compiler, not a check!
```

At the **borders** of a program, real checks are needed: by hand or with a library such as Zod. You'll write a small one in the practice.

Turn on `"strict": true` at once: without it, half the benefit disappears.
