## Where to run JavaScript

- **Browser console**: press F12 and open *Console*. Type an expression, press Enter, see the result.
- **An HTML page**: `<script src="app.js" defer></script>` or `<script type="module" src="app.js"></script>`.
- **Node.js**: `node app.js`.
- **This course**: every practice has an editor. Your code runs in your own browser, and what `console.log` prints is compared with the expected output.

## Statements, semicolons, comments

```js
// one-line comment
/* a comment
   over several lines */
const name = "Olha";          // a statement ends with a semicolon
console.log("Hello,", name);  // Hello, Olha
```

JavaScript inserts missing semicolons automatically (**ASI**), but not always where you expect. The classic trap is `return`:

```js
function getUser() {
  return          // ASI puts a semicolon here
  { name: "Olha" };
}
console.log(getUser()); // undefined
```

A line that starts with `(`, `[` or a backtick is glued to the previous one. Either always write semicolons or let a formatter such as Prettier do it.

## More than console.log

```js
console.log({ a: 1, b: [2, 3] }); // { a: 1, b: [ 2, 3 ] }
console.error("Something failed"); // prints to the error stream
console.table([{ id: 1 }, { id: 2 }]); // a table in DevTools
console.assert(1 > 2, "math is broken"); // prints only if false
```

When something doesn't work, print the value **and its type**: `console.log(x, typeof x)`. Half of all beginner bugs are a string where a number was expected.

## Naming

Names may contain letters, digits, `$` and `_`, and can't start with a digit. The convention is `camelCase` for variables and functions, `PascalCase` for classes and `UPPER_SNAKE_CASE` for constants known in advance, such as `MAX_RETRIES`.
