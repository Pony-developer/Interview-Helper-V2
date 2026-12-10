Put a function name in front of a template literal, and JavaScript calls that function with the pieces instead of building a string.

```js
function show(strings, ...values) {
  console.log(strings); // [ 'Hi ', ', you have ', ' messages' ]
  console.log(values);  // [ 'Ann', 5 ]
}
const name = "Ann";
show`Hi ${name}, you have ${5} messages`;
```

The first argument is an array of the fixed text parts, the rest are the values. There is always one more text part than values.

## What it is good for: safe HTML

A tag can treat the fixed text (which you wrote) and the values (which a user may have written) differently:

```js
const escape = (s) => String(s)
  .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

function html(strings, ...values) {
  return strings.reduce((out, part, i) =>
    out + part + (i < values.length ? escape(values[i]) : ""), "");
}
const comment = '<img src=x onerror="steal()">';
console.log(html`<p>${comment}</p>`);
// <p>&lt;img src=x onerror=&quot;steal()&quot;></p>
```

The same idea protects SQL queries in libraries (the values become query parameters) and powers CSS-in-JS and GraphQL tags.

## Raw strings

`String.raw` is a built-in tag that leaves backslashes alone, which is handy for Windows paths and regular expressions:

```js
console.log(String.raw`C:\new\table`); // C:\new\table
console.log(`C:\new`.length);          // 5: \n became a line break
```
