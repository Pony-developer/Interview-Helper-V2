**Destructuring** unpacks an object or array into variables in one line.

```js
const user = { name: "Ann", role: "admin", address: { city: "Lviv" } };
const { name, role: position, age = 18, address: { city } } = user;
console.log(name, position, age, city); // Ann admin 18 Lviv
```

- `role: position` renames;
- `age = 18` gives a default (only for `undefined`);
- `address: { city }` goes one level down. It throws if `address` is missing, so add `= {}` when that can happen.

## Arrays

```js
const [first, , third = "none", ...rest] = ["a", "b", undefined, "d", "e"];
console.log(first, third, rest); // a none [ 'd', 'e' ]
const [year, month] = "2026-05-01".split("-");
console.log(year, month);        // 2026 05
```

It works with any iterable, including strings, `Map` and `Set`.

## Rest: everything else

```js
const { password, ...safe } = { id: 1, login: "ann", password: "secret" };
console.log(safe); // { id: 1, login: 'ann' }
```

This is the simplest way to copy an object without one field.

## In parameters

```js
function connect({ host = "localhost", port = 5432 } = {}) {
  return `${host}:${port}`;
}
console.log(connect({ port: 3000 })); // localhost:3000
console.log(connect());               // localhost:5432
```

## Spread

The same three dots on the other side of `=` **expand** a value.

```js
const defaults = { theme: "light", lang: "en" };
const settings = { ...defaults, lang: "uk" }; // later keys win
console.log(settings); // { theme: 'light', lang: 'uk' }
const isAdmin = false;
console.log({ id: 1, ...(isAdmin && { secret: 1 }) }); // { id: 1 }
```

How to tell them apart: in a place that **receives** values (a parameter, the left side) the dots collect, and it is *rest*. In a place that **gives** values (a call, a literal) they expand, and it is *spread*.
