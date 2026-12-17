## Types that refer to themselves

A type alias may mention itself, as long as the reference sits inside an object, an array or a conditional type:

```ts
type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

type TreeNode = { id: string; children: TreeNode[] };

type Loop = Loop | string; // error: circularly references itself
```

Data that nests to any depth (JSON, menus, comment threads, the organisation chart of a CRM) is described naturally this way.

## Recursive mapped types

The built-in `Readonly<T>` and `Partial<T>` only touch the top level. Recursion makes deep versions:

```ts
type DeepReadonly<T> = T extends (...args: any[]) => unknown
  ? T                                      // leave functions alone
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

type DeepPartial<T> = T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;

type Settings = { theme: { mode: "light" | "dark" } };
declare const s: DeepReadonly<Settings>;
s.theme.mode = "dark"; // error: mode is read-only
```

Arrays are objects too, and mapped types over an array type keep it an array, so `DeepReadonly<string[]>` is `readonly string[]`.

## Recursive conditional types

A conditional type can call itself on a smaller piece of its input: a string, a tuple or a nested property. That is how libraries type dotted paths:

```ts
type Paths<T> = T extends object
  ? { [K in keyof T & string]: K | `${K}.${Paths<T[K]>}` }[keyof T & string]
  : never;

type PathValue<T, P extends string> = P extends `${infer K}.${infer Rest}`
  ? K extends keyof T ? PathValue<T[K], Rest> : never
  : P extends keyof T ? T[P] : never;

type P = Paths<Settings>;                   // "theme" | "theme.mode"
type V = PathValue<Settings, "theme.mode">; // "light" | "dark"
```

Read `Paths` as: for every key `K`, either `K` itself or `K.` followed by a path inside `T[K]`; then `[keyof T & string]` collects the values of that object type into one union. Form libraries (`register("address.city")`) and i18n libraries (`t("errors.required")`) are typed like this.

Strings can be processed character by character too:

```ts
type TrimStart<S extends string> = S extends ` ${infer R}` ? TrimStart<R> : S;
type TrimEnd<S extends string> = S extends `${infer R} ` ? TrimEnd<R> : S;
type Trim<S extends string> = TrimStart<TrimEnd<S>>;
type T1 = Trim<"  hi  ">; // "hi"
```

## Distribution and how to stop it

A conditional type over a naked type parameter is applied to every member of a union separately. Usually that's what you want; when it isn't, wrap both sides in a tuple:

```ts
type IsString<T> = T extends string ? true : false;
type A = IsString<string | number>;      // boolean (true | false)

type IsOnlyString<T> = [T] extends [string] ? true : false;
type B = IsOnlyString<string | number>;  // false
```

## Limits

The compiler stops deep instantiations: after about a hundred nested levels for most recursive types, and about a thousand for tail-recursive conditional types (where the recursive call is the whole branch). Past that you get *"Type instantiation is excessively deep and possibly infinite"*. Keep recursive types shallow, add a depth counter when the input can be large, and expose simple types at the edge of your API. Type-level programming is a tool for libraries and shared helpers. In application code, a slightly looser type with a clear name usually beats a clever one nobody can debug.
