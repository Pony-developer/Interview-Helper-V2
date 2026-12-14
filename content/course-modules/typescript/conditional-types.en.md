## Types with if/else

A **conditional type** chooses between two types:

```ts
type IsString<T> = T extends string ? true : false;

type A = IsString<"hi">;  // true
type B = IsString<42>;    // false
```

`T extends U ? X : Y` reads "if `T` is assignable to `U`, then `X`, otherwise `Y`". It's evaluated by the compiler; nothing runs.

## Distribution over unions

When `T` is a bare type parameter and you pass a union, the condition is applied to **each member** and the results are joined:

```ts
type ToArray<T> = T extends unknown ? T[] : never;
type R = ToArray<string | number>; // string[] | number[]
```

That's how `Exclude` works:

```ts
type MyExclude<T, U> = T extends U ? never : T;
type S = MyExclude<"a" | "b" | "c", "a">; // "b" | "c": 'never' disappears from a union
```

To stop distribution, wrap both sides in brackets: `[T] extends [unknown] ? T[] : never` gives `(string | number)[]`.

## infer: pulling a type out

Inside the `extends` clause, `infer X` declares a type variable and captures whatever stands in that position:

```ts
type ElementOf<T> = T extends readonly (infer E)[] ? E : never;
type N = ElementOf<number[]>;          // number

type Unwrap<T> = T extends Promise<infer V> ? Unwrap<V> : T;
type U = Unwrap<Promise<Promise<string>>>; // string: conditional types can recurse

type MyReturnType<F> = F extends (...args: any[]) => infer R ? R : never;
```

`ReturnType`, `Parameters`, `Awaited` and `InstanceType` are built exactly like this.

## infer with template literals

```ts
type RouteParam<S extends string> = S extends `${string}:${infer P}/${infer Rest}`
  ? P | RouteParam<Rest>
  : S extends `${string}:${infer P}`
    ? P
    : never;

type P = RouteParam<"/accounts/:accountId/contacts/:contactId">; // "accountId" | "contactId"
```

Router libraries use this to type the `params` object of a route.

## Practical advice

- Conditional types shine in **library** code: they make the result type follow the arguments.
- In application code, a union, an overload or a generic constraint is usually clearer.
- When a type gets complicated, test it. A common trick is an "expect" helper that fails to compile when two types differ:

```ts
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
const check: Equal<RouteParam<"/a/:id">, "id"> = true; // compile error if the type is wrong
```
