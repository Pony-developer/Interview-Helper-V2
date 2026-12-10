Besides its value, every property has three flags:

| Flag | If `false` |
| --- | --- |
| `writable` | the value can't be changed |
| `enumerable` | hidden from `for...in`, `Object.keys`, spread and JSON |
| `configurable` | can't be deleted, and the flags can't be changed back |

Ordinary assignment sets all three to `true`. `Object.defineProperty` sets missing ones to `false`.

```js
const user = { name: "Ann" };
Object.defineProperty(user, "id", { value: 7 });
console.log(user.id, Object.keys(user));  // 7 [ 'name' ]
console.log(Object.getOwnPropertyDescriptor(user, "id"));
// { value: 7, writable: false, enumerable: false, configurable: false }
user.id = 8;  // TypeError in strict mode, silently ignored otherwise
```

## Whole-object locks

| | Add | Delete | Change |
| --- | --- | --- | --- |
| `Object.preventExtensions` | ✗ | ✓ | ✓ |
| `Object.seal` | ✗ | ✗ | ✓ |
| `Object.freeze` | ✗ | ✗ | ✗ |

All of them are shallow.

## Accessors

A property can be a pair of functions instead of a value. From outside it looks like ordinary data.

```js
const rect = {
  w: 3, h: 4,
  get area() { return this.w * this.h; },
  set square(side) { this.w = this.h = side; },
};
console.log(rect.area);   // 12: no parentheses
rect.square = 5;
console.log(rect.area);   // 25
```

Getters are good for **computed values** and setters for **validation**. If a setter stores the value, keep it in a different property (such as `_name` or a private `#name`); writing to itself is endless recursion.

```js
const account = {
  _age: 0,
  get age() { return this._age; },
  set age(v) {
    if (v < 0) throw new RangeError("age must be positive");
    this._age = v;
  },
};
account.age = 20;
console.log(account.age); // 20
```

A getter should be fast and have no side effects: a reader doesn't expect `user.name` to send a request.
