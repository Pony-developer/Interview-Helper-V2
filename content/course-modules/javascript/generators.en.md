A **generator** is a function that can pause in the middle and continue later. It is written with `function*` and pauses at `yield`.

```js
function* greet() {
  console.log("start");
  yield "one";
  console.log("middle");
  yield "two";
}
const g = greet();          // nothing runs yet
console.log(g.next().value); // start, one
console.log(g.next().value); // middle, two
console.log(g.next().done);  // true
```

A generator object is both an iterator and iterable, so the range from the previous lecture shrinks to three lines:

```js
function* range(from, to, step = 1) {
  for (let i = from; i <= to; i += step) yield i;
}
console.log([...range(1, 10, 3)]); // [ 1, 4, 7, 10 ]
```

## Infinite sequences and pipelines

```js
function* naturals() { let n = 1; while (true) yield n++; }
function* filter(it, test) { for (const x of it) if (test(x)) yield x; }
function* take(it, count) {
  if (count <= 0) return;
  for (const x of it) {
    yield x;
    if (--count === 0) return;
  }
}
console.log([...take(filter(naturals(), (n) => n % 7 === 0), 3)]); // [ 7, 14, 21 ]
```

Each number passes through the whole pipeline before the next one is produced. No intermediate arrays.

## Delegation

`yield*` yields everything from another iterable, which makes tree walking beautiful:

```js
function* walk(node) {
  yield node.name;
  for (const child of node.children ?? []) yield* walk(child);
}
```

## Two-way communication

`next(value)` sends a value **into** the generator: it becomes the result of `yield`. `throw(error)` throws at the `yield`, and `return()` finishes the generator, running `finally`.

```js
function* ask() {
  const name = yield "Your name?";
  yield `Hi, ${name}`;
}
const dialog = ask();
console.log(dialog.next().value);       // Your name?
console.log(dialog.next("Ann").value);  // Hi, Ann
```

This is what `async`/`await` grew out of: pause on a promise, resume with its value.
