`this` is a hidden parameter that every ordinary function receives. Its value is decided **by the way the function is called**, not by where it is written. Find the call and go down this list:

| Call | `this` is |
| --- | --- |
| `new Fn()` | the new object |
| `fn.call(obj)`, `fn.apply(obj)`, `fn.bind(obj)` | `obj` |
| `obj.fn()` | `obj`, what stands before the dot |
| `fn()` | `undefined` in strict mode, the global object otherwise |

An arrow function ignores the list: it has no own `this` and takes it from the code around it.

```js
function who() {
  return this?.name;
}
const ann = { name: "Ann", who };
const bob = { name: "Bob", who };
console.log(ann.who(), bob.who()); // Ann Bob: one function, two calls
console.log(who());                // undefined
console.log(who.call(ann));        // Ann
```

## Losing this

The most common bug: a method is taken off its object and then called as a plain function.

```js
const timer = {
  label: "Tea",
  ring() { return this?.label; },
};
const ring = timer.ring;        // no call yet, only a copy of the reference
console.log(ring());            // undefined
console.log(timer.ring());      // Tea
```

The same happens in `setTimeout(timer.ring, 100)`, in `button.addEventListener("click", obj.save)` and in destructuring `const { ring } = timer`. In every case the dot is gone by the time of the call.

## Three ways to fix it

```js
const f1 = () => timer.ring();       // a wrapper arrow: called with a dot again
const f2 = timer.ring.bind(timer);   // a copy with a fixed this
console.log(f1(), f2());             // Tea Tea
```

The third way, a class field with an arrow function, is in the module on classes.

## Nested functions

An inner ordinary function has its **own** `this`. Use an arrow inside methods:

```js
const team = {
  name: "Core",
  members: ["A", "B"],
  list() {
    return this.members.map((m) => `${this.name}:${m}`); // arrow: this is team
  },
};
console.log(team.list()); // [ 'Core:A', 'Core:B' ]
```
