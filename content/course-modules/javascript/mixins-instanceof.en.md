## Mixins

A class can have only one parent, but behaviour can be added from several sources. A **mixin** is a function that takes a class and returns an extended one:

```js
const Serializable = (Base) => class extends Base {
  toJSON() { return { type: this.constructor.name, ...this }; }
};
const Timestamped = (Base) => class extends Base {
  createdAt = 0;
};
class Note {
  constructor(text) { this.text = text; }
}
class SavedNote extends Serializable(Timestamped(Note)) {}
console.log(JSON.stringify(new SavedNote("hi")));
// {"type":"SavedNote","text":"hi","createdAt":0}
```

`extends` accepts any expression, which is what makes this work. The simpler form is `Object.assign(SomeClass.prototype, methods)`, but it has no `super`.

## instanceof, and when it lies

`obj instanceof Class` checks the prototype chain. It fails:

- across iframes and workers, where `Array` is a different function (so use `Array.isArray`);
- when two copies of one package are installed;
- for objects that came from JSON: they are plain.

Often a better check is **duck typing**: does the object have what I need? For example, `typeof x?.then === "function"`.

## Extending built-ins

```js
class Stack extends Array {
  get top() { return this.at(-1); }
}
const s = Stack.from([1, 2, 3]);
console.log(s.top, s.filter((x) => x > 1) instanceof Stack); // 3 true
```

Built-in methods create results of *your* class. To turn this off, define `static get [Symbol.species]() { return Array; }`. The most useful thing to extend is `Error`; the next module is about it.

## Abstract classes and interfaces

JavaScript has neither. An abstract class can be imitated with `new.target`:

```js
class Repo {
  constructor() {
    if (new.target === Repo) throw new TypeError("Repo is abstract");
  }
}
```

Interfaces exist only in TypeScript, and only at compile time.
