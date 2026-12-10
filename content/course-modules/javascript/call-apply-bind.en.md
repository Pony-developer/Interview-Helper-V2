## Calling with a chosen this

```js
function intro(greeting, mark) {
  return `${greeting}, ${this.name}${mark}`;
}
const user = { name: "Ann" };
console.log(intro.call(user, "Hi", "!"));     // arguments one by one
console.log(intro.apply(user, ["Hi", "!"]));  // arguments as an array
const bound = intro.bind(user, "Hello");      // doesn't call: returns a new function
console.log(bound("?"));                      // Hello, Ann?
```

`bind` fixes `this` for good: calling the result with another object or binding it again changes nothing. It can also fix the first arguments, which is called **partial application**.

## Method borrowing

`call` lets you use a method of one object on another. Famous examples:

```js
const type = (v) => Object.prototype.toString.call(v).slice(8, -1);
console.log(type([]), type(null), type(new Date(0))); // Array Null Date

const arrayLike = { 0: "a", 1: "b", length: 2 };
console.log(Array.prototype.join.call(arrayLike, "+")); // a+b
```

## Arrow functions

An arrow differs from an ordinary function in more than syntax:

- no own `this`: `call`, `apply` and `bind` can't change it;
- no `arguments`: use `...args`;
- can't be used with `new`, has no `prototype`;
- can't be a generator.

That makes it perfect for callbacks and wrong for object methods:

```js
const counter = {
  n: 5,
  bad: () => typeof this,       // this of the surrounding module
  good() { return this.n; },
};
console.log(counter.bad(), counter.good()); // undefined 5
```

| Use an arrow for | Use an ordinary function for |
| --- | --- |
| callbacks of `map`, `then`, timers | methods of objects and classes |
| functions inside methods | functions called with `new` |
| short expressions | handlers that need `this` = the element |
