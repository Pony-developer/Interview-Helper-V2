Interviewers like asking "what appeared in ES6?". Here is the map; each topic has its own lecture in this course.

## ES2015 (ES6): the big one

`let`/`const`, arrow functions, classes, template literals, destructuring, default and rest parameters, spread, modules, promises, `Map`/`Set`/`WeakMap`, symbols, iterators and generators, `Proxy`/`Reflect`, typed arrays.

## Then a little every year

| Year | Main features |
| --- | --- |
| 2016 | `**`, `array.includes` |
| 2017 | `async`/`await`, `Object.entries`/`values`, `padStart` |
| 2018 | object rest/spread, `for await`, `finally`, named regex groups, lookbehind |
| 2019 | `flat`/`flatMap`, `Object.fromEntries`, `catch` without a parameter, stable `sort` |
| 2020 | `?.`, `??`, `BigInt`, `Promise.allSettled`, dynamic `import()`, `globalThis`, `matchAll` |

## Old and new, side by side

```js
// ES5
var self = this;
var names = users.filter(function (u) { return u.age > 18; })
  .map(function (u) { return u.name; });
var city = user && user.address && user.address.city || "unknown";

// today
const names2 = users.filter((u) => u.age > 18).map((u) => u.name);
const city2 = user?.address?.city ?? "unknown";
```

Note that the last two lines aren't quite equal: `||` would also replace an empty string.

## How a feature gets into the language

TC39 proposals go through stages: 0 (an idea), 1 (under discussion), 2 (a draft), 2.7 (the specification is ready), 3 (being implemented in browsers), 4 (finished). What is at stage 3 can be used with a transpiler; stages 1 and 2 may still change or die.
