## Mapped types

A mapped type builds an object type by going over a union of keys:

```ts
type Flags<T> = { [K in keyof T]: boolean };

type Contact = { name: string; email: string };
type ContactFlags = Flags<Contact>; // { name: boolean; email: boolean }
```

Read `[K in keyof T]` as "for every key `K` of `T`". The value type can use `K`: `T[K]` keeps each property's own type.

Most utility types are mapped types you could write yourself:

```ts
type MyPartial<T> = { [K in keyof T]?: T[K] };
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };
type MyRecord<K extends PropertyKey, V> = { [P in K]: V };
```

## Modifiers

Add or remove `?` and `readonly` with `+` and `-`:

```ts
type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type Complete<T> = { [K in keyof T]-?: T[K] };   // the built-in Required<T>
```

## Remapping keys with as

Since TypeScript 4.1, `as` renames or filters keys:

```ts
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};
type ContactGetters = Getters<Contact>;
// { getName: () => string; getEmail: () => string }

type OnlyStrings<T> = {
  [K in keyof T as T[K] extends string ? K : never]: T[K];  // 'never' drops the key
};
```

`string & K` is needed because keys may also be numbers or symbols, and `Capitalize` accepts only strings.

## Template literal types

Template literals work on types too:

```ts
type Locale = "en" | "uk";
type Page = "home" | "about";
type Route = `/${Locale}/${Page}`;
// "/en/home" | "/en/about" | "/uk/home" | "/uk/about"
```

A union in a placeholder produces every combination. Built-in helpers change case: `Uppercase`, `Lowercase`, `Capitalize`, `Uncapitalize`.

Patterns can also describe open sets of strings:

```ts
type CssSize = `${number}px` | `${number}rem`;
const a: CssSize = "12px";  // ok
const b: CssSize = "12pt";  // error

type EventHandlers = `on${Capitalize<"click" | "focus">}`; // "onClick" | "onFocus"
```

## Where you'll meet them

You'll rarely write complex mapped types in application code, but you will **read** them in library typings: React props, form libraries, ORMs and API clients. Knowing the syntax turns a scary error message into something you can follow. In your own code, prefer the built-in utility types (next module) and keep custom ones short and named.
