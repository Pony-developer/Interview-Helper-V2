An object is a collection of properties: pairs of a key and a value.

```js
const size = "L";
const shirt = {
  color: "blue",
  size,                       // shorthand for size: size
  "fabric type": "cotton",    // quotes for unusual keys
  [`price_${size}`]: 500,     // computed key
  describe() {                // method
    return `${this.color} ${this.size}`;
  },
};
console.log(shirt.color, shirt["fabric type"], shirt.price_L); // blue cotton 500
console.log(shirt.describe()); // blue L
```

Use the dot when you know the name, and square brackets when the name is in a variable: `shirt[key]`.

## Keys are strings or symbols

Any other key is converted to a string. That is why an object can't use objects as keys (a `Map` can):

```js
const o = {};
o[1] = "one";
o[{}] = "oops";
console.log(Object.keys(o)); // [ '1', '[object Object]' ]
```

## Does the property exist?

```js
const user = { name: undefined };
console.log("name" in user);               // true
console.log(Object.hasOwn(user, "name"));  // true, ignores inherited ones
console.log(user.name === undefined);      // true, though the key exists
delete user.name;
console.log("name" in user);               // false
```

## Walking through an object

```js
const prices = { tea: 40, coffee: 55 };
const doubled = Object.fromEntries(
  Object.entries(prices).map(([k, v]) => [k, v * 2]),
);
console.log(doubled); // { tea: 80, coffee: 110 }
```

`Object.keys`, `values` and `entries` return arrays of the object's own enumerable string keys.

## Order of keys

Integer-like keys come first, ascending; then the other strings in the order they were added. So `{ b: 1, 2: 1, 1: 1 }` is walked as `1, 2, b`. If order matters, use an array or a `Map`.
