## The global scope

Names declared at the top of an ordinary script are visible to every other script on the page, so two libraries can overwrite each other. `var` and function declarations even become properties of the global object (`globalThis`, also known as `window` in a browser).

## IIFE: a scope on the spot

Before ES modules, people hid names inside a function called immediately:

```js
const result = (function () {
  const secret = 42;       // invisible outside
  return secret * 2;
})();
console.log(result); // 84
```

The parentheses turn the declaration into an expression; otherwise it can't be called on the spot. You will meet this in old code and in bundler output. Today a block `{ ... }` with `let`/`const` or a module does the same job. The async form is still useful where top-level `await` isn't available: `(async () => { ... })()`.

## The module pattern

An IIFE that returns a public interface:

```js
const cart = (() => {
  const items = [];                          // private
  const sum = () => items.reduce((s, i) => s + i.price, 0);
  return {
    add(name, price) { items.push({ name, price }); },
    total: () => sum(),
  };
})();
cart.add("tea", 40);
cart.add("bun", 25);
console.log(cart.total(), cart.items); // 65 undefined
```

Two conditions make a module: an outer function that runs at least once, and a returned function that closes over its private state. A plain object with functions in it is not a module, because it has nothing private.

## A factory or a singleton

The IIFE gives one instance. Remove the immediate call, keep the function, and you have a **factory** that makes as many independent modules as you like. An ES module file is like the first version: it runs once, and everyone who imports it shares the same state.
