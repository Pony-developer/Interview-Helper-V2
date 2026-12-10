Every object has a hidden link to another object, its **prototype** (or to `null`). When you read a property that the object doesn't have, JavaScript looks in the prototype, then in the prototype's prototype, up to `null`.

```js
const animal = {
  legs: 4,
  describe() { return `${this.name} has ${this.legs} legs`; },
};
const cat = Object.create(animal); // cat's prototype is animal
cat.name = "Murko";
console.log(cat.describe());       // Murko has 4 legs
console.log(Object.getPrototypeOf(cat) === animal); // true
```

This is **delegation**, not copying. Change `animal.legs`, and the cat sees the change at once.

## Writing goes to the object itself

```js
cat.legs = 3;                       // creates an own property
console.log(cat.legs, animal.legs); // 3 4
delete cat.legs;
console.log(cat.legs);              // 4: the prototype shows through again
```

Reading climbs the chain, writing doesn't. The exception is a setter in the prototype: it gets called, with `this` being the original object.

## this doesn't care about prototypes

In `cat.describe()` the method was found in `animal`, but `this` is `cat`: what stands before the dot. That is why one shared method works for thousands of objects.

## The trap: a shared mutable value

```js
const base = { tags: [] };
const a = Object.create(base);
const b = Object.create(base);
a.tags.push("x");          // reads tags from base and changes it there
console.log(b.tags);       // [ 'x' ]
```

Keep methods in prototypes and data in the objects themselves.

## The full chain

```js
// [1, 2] → Array.prototype → Object.prototype → null
console.log(Object.getPrototypeOf([]) === Array.prototype);  // true
console.log([].map === Array.prototype.map);                 // true
console.log(Object.getPrototypeOf(Object.prototype));        // null
```

`for...in` also visits inherited enumerable properties; `Object.keys` and `Object.hasOwn` look only at own ones. `Object.create(null)` makes an object with no prototype at all: a clean dictionary. `__proto__` is an old accessor for the same link; prefer `Object.getPrototypeOf`.
