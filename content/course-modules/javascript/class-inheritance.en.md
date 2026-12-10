```js
class Shape {
  constructor(name) { this.name = name; }
  area() { return 0; }
  toString() { return `${this.name}: ${this.area()}`; }
}
class Square extends Shape {
  constructor(side) {
    super("square");        // must come before this
    this.side = side;
  }
  area() { return this.side ** 2; }   // override
}
class LabeledSquare extends Square {
  toString() { return `[${super.toString()}]`; } // extend the parent's method
}
console.log(String(new Square(3)));        // square: 9
console.log(String(new LabeledSquare(2))); // [square: 4]
```

Note that `Shape.toString` calls `this.area()` and gets the child's version. This is **polymorphism**: the parent sets the skeleton, children fill in the details.

## Why super() is required

In a child class the object is created by the **parent** constructor. Until `super()` runs, there is no `this`, and touching it throws a ReferenceError. If you don't write a constructor, JavaScript adds one that passes all the arguments to `super`.

## A trap: fields and the parent's constructor

```js
class Parent {
  constructor() { this.init(); }
  init() {}
}
class Child extends Parent {
  items = [];
  init() { console.log(this.items); }
}
new Child(); // undefined
```

The child's fields are set only **after** `super()` returns. The overridden method already runs, but the field isn't there yet. Don't call overridable methods from constructors.

## Static members are inherited too

`extends` links two chains: `Child.prototype → Parent.prototype` for methods and `Child → Parent` for statics.

## Composition over inheritance

Deep hierarchies are rigid: a class has exactly one parent. Ask "**is** it one or does it **have** one?". A car *has* an engine, so make it a field:

```js
class Car {
  #engine;
  constructor(engine) { this.#engine = engine; }
  start() { return this.#engine.start(); }
}
console.log(new Car({ start: () => "electric hum" }).start()); // electric hum
```

Now any engine fits, including a fake one in tests.
