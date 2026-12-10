**Scope** answers the question "which variables can I see from here?". JavaScript's scope is **lexical**: it depends on where the code is *written*, not on where it is called from.

```js
const color = "green";          // outer scope
function paint() {
  const shape = "circle";       // function scope
  if (true) {
    const size = 3;             // block scope
    console.log(color, shape, size);
  }
  // console.log(size);         // ReferenceError: not visible here
}
paint(); // green circle 3
```

To find a name, the engine looks in the current scope, then in the one around it, and so on up to the global scope. This is the **scope chain**. Looking inward is impossible.

## Shadowing

An inner variable with the same name hides the outer one:

```js
let x = 1;
{
  let x = 2;
  console.log(x); // 2
}
console.log(x);   // 1
```

## Hoisting

Before running a scope, the engine registers every declaration in it. So names exist from the first line of the scope, but in different states:

| Declaration | Before its line |
| --- | --- |
| `function f() {}` | works completely |
| `var x` | `undefined` |
| `let x`, `const x`, `class X` | ReferenceError |

The zone from the start of the block to the `let` line is the **temporal dead zone** (TDZ). The variable is known but can't be touched:

```js
let city = "Lviv";
function show() {
  console.log(city);   // ReferenceError, not "Lviv"!
  let city = "Kyiv";
}
```

The inner `city` is already registered in the function, so it shadows the outer one and is still "dead" on that line. This is the proof that `let` is hoisted too.

## How it works inside

Each time a block or function runs, the engine creates a **lexical environment**: a table of the local names plus a link to the outer environment. Two calls of the same function get two separate tables. Remember this picture: closures follow from it.
