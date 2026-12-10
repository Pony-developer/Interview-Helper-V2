A pattern is a named solution to a frequent problem. In JavaScript many classic patterns shrink to a few lines, because functions are values.

## Factory: hide how an object is created

```js
function createStorage(kind) {
  const data = new Map();
  if (kind === "memory") return { get: (k) => data.get(k), set: (k, v) => data.set(k, v) };
  if (kind === "local") return {
    get: (k) => JSON.parse(localStorage.getItem(k)),
    set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  };
  throw new Error(`Unknown storage: ${kind}`);
}
```

The rest of the code knows only `get` and `set`. In a test you ask for `"memory"`.

## Singleton: one for all

An ES module already is one, since it runs once:

```js
// config.js
export const config = { apiUrl: "/api" };
```

Be careful: a singleton is a global variable in a suit. It makes tests depend on each other.

## Strategy: interchangeable algorithms

Instead of a chain of `if`s, an object of functions:

```js
const shipping = {
  post: (kg) => 50 + kg * 5,
  courier: (kg) => 120 + kg * 8,
  pickup: () => 0,
};
const cost = (way, kg) => {
  const strategy = shipping[way];
  if (!strategy) throw new Error(`Unknown way: ${way}`);
  return strategy(kg);
};
console.log(cost("post", 2), cost("pickup", 9)); // 60 0
```

A new way of delivery is one new line, and the existing code stays untouched.

## Adapter: make things fit

A wrapper gives somebody else's interface the form you need:

```js
const toCelsiusSensor = (american) => ({
  read: () => Math.round((american.fahrenheit() - 32) / 1.8),
});
console.log(toCelsiusSensor({ fahrenheit: () => 212 }).read()); // 100
```

Wrap third-party libraries this way, and replacing one means changing a single file.

## Facade: a simple door to a complex system

`openVideo(url)` inside may create a player, load subtitles and restore the position, but the caller sees one function.
