Before classes, objects of one kind were made by a **constructor function**, and classes still work this way under the hood.

```js
function User(name) {
  this.name = name;              // own data
}
User.prototype.hello = function () {  // shared method
  return `Hi, ${this.name}`;
};
const ann = new User("Ann");
const bob = new User("Bob");
console.log(ann.hello());            // Hi, Ann
console.log(ann.hello === bob.hello); // true: one function for all
```

## What new does

1. Creates an empty object.
2. Sets its prototype to `User.prototype`.
3. Calls `User` with `this` = the new object.
4. Returns that object, unless the function returned another **object** itself.

## Two different "prototypes"

This confuses everybody, so slowly:

- `User.prototype` is an ordinary property of the **function**. It is the object that instances will get as their prototype.
- The hidden link of an **instance** is what is actually used for lookups: `Object.getPrototypeOf(ann) === User.prototype`.

```js
console.log(Object.getPrototypeOf(ann) === User.prototype); // true
console.log(ann.prototype);                                 // undefined
console.log(User.prototype.constructor === User);           // true
console.log(ann instanceof User);                           // true
```

`instanceof` asks: is `User.prototype` somewhere in the chain of `ann`? Nothing more.

## Inheritance by hand

```js
function Admin(name) {
  User.call(this, name);                       // run the parent's constructor
}
Admin.prototype = Object.create(User.prototype);
Admin.prototype.constructor = Admin;
console.log(new Admin("Eva").hello()); // Hi, Eva
```

A `class Admin extends User` writes these lines for you. Knowing them explains a lot of interview questions.

## Native prototypes

You *can* add methods to `Array.prototype`, but you shouldn't: two libraries may add different methods under the same name, and a future standard may too. The only accepted case is a **polyfill**: adding a standard method that an old engine lacks.
