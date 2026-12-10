A variable doesn't hold an object. It holds a **reference**: the address where the object lives.

```js
const a = { count: 1 };
const b = a;          // the address is copied, not the object
b.count = 99;
console.log(a.count); // 99
console.log({} === {}); // false: two different objects
```

## Passing to a function

Arguments are copied, but for an object the copied thing is the reference. A function can change the object's contents, but can't make your variable point elsewhere.

```js
function rename(user) {
  user.name = "Changed";          // visible outside
  user = { name: "Brand new" };   // not visible outside
}
const u = { name: "Ann" };
rename(u);
console.log(u.name); // Changed
```

## Shallow copy

Spread copies the first level. Nested objects stay shared.

```js
const original = { name: "Ann", address: { city: "Lviv" } };
const copy = { ...original };
copy.name = "Bob";
copy.address.city = "Kyiv";
console.log(original.name, original.address.city); // Ann Kyiv
```

## Deep copy

```js
const deep = structuredClone({ date: new Date(0), tags: new Set(["a"]) });
console.log(deep.date instanceof Date, deep.tags.has("a")); // true true
```

`structuredClone` copies nested objects, dates, maps, sets and even circular references. It fails on functions and loses class prototypes. The old trick `JSON.parse(JSON.stringify(x))` silently damages data: dates become strings, `undefined` disappears, `Map` becomes `{}`.

## Changing without mutating

In React and Redux you build a new object along the path of the change:

```js
const state = { user: { name: "Ann", age: 20 }, theme: "dark" };
const next = { ...state, user: { ...state.user, age: 21 } };
console.log(state.user.age, next.user.age);  // 20 21
```

## Freezing

`Object.freeze(obj)` forbids changes on the first level only. In strict mode an attempt throws a TypeError.
