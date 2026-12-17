## Tuples are arrays with a type per position

A tuple type fixes the length and the type of every element:

```ts
type Point = [number, number];
type Entry = [key: string, value: number];       // labels: for readers and hints only
type Row = [id: string, qty: number, note?: string]; // an optional element at the end

const row: Row = ["A-1", 3];
row.length; // 2 | 3
```

Labels don't change type checking, but they show up in editor hints and in parameter lists built from tuples, so `(key: string, value: number) => void` reads better than `(args_0: string, args_1: number) => void`.

`readonly` tuples can't be pushed to or reassigned element by element. `as const` produces them:

```ts
const origin = [0, 0] as const;  // readonly [0, 0]
```

## Rest elements

A rest element says "any number of these" and can sit anywhere, not only at the end:

```ts
type Command = [name: string, ...args: string[]];
type WithCallback = [...args: unknown[], callback: (err: Error | null) => void];
```

## Variadic tuple types

A rest element can also be a **generic** tuple. That lets types concatenate and split tuples:

```ts
type Concat<A extends unknown[], B extends unknown[]> = [...A, ...B];
type C = Concat<[string], [number, boolean]>; // [string, number, boolean]

function prepend<H, T extends unknown[]>(head: H, items: T): [H, ...T] {
  return [head, ...items];
}
const r = prepend("A-1", [25, true] as [number, boolean]); // [string, number, boolean]
```

Combined with `infer`, you can take tuples apart:

```ts
type Head<T extends unknown[]> = T extends [infer H, ...unknown[]] ? H : never;
type Tail<T extends unknown[]> = T extends [unknown, ...infer R] ? R : [];
type Last<T extends unknown[]> = T extends [...unknown[], infer L] ? L : never;

type H = Head<[1, 2, 3]>; // 1
type R = Tail<[1, 2, 3]>; // [2, 3]
```

## Tuples and function parameters

A function's parameter list *is* a tuple type. `Parameters<F>` gives you that tuple, and a rest parameter typed with a tuple gives you a function back. This is how typed wrappers keep the exact signature of what they wrap:

```ts
function withLogging<A extends unknown[], R>(fn: (...args: A) => R) {
  return (...args: A): R => {
    console.log("call", args);
    return fn(...args);
  };
}

const add = (a: number, b: number) => a + b;
const loggedAdd = withLogging(add); // (a: number, b: number) => number
```

The same trick types `bind`-like helpers, event emitters (an event name maps to a tuple of arguments) and `Promise.all`, which returns a tuple when you pass a tuple.

## When to reach for a tuple

Tuples suit short, positional data: a `[value, setValue]` pair returned by a hook, a CSV row, the arguments of an event. Once a tuple has more than three elements or the positions aren't obvious, an object with named properties is easier to read and to extend.
