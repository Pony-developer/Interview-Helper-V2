A **module** is a file with its own scope. Nothing leaves it unless you export it.

```js
// math.js
export const PI = 3.14159;
export function area(r) { return PI * r * r; }
export default function circle(r) { return { r, area: area(r) }; }
```

```js
// main.js
import circle, { area, PI as pi } from "./math.js";
import * as math from "./math.js";
console.log(area(2) === math.area(2)); // true
```

## Named or default?

| | Named | Default |
| --- | --- | --- |
| How many per file | any number | one |
| Name at the import | the same, or `as` | any |
| Editor help and renaming | reliable | weaker |

Many teams use named exports only: one thing has one name in the whole project.

## Rules worth knowing

- A module **runs once**, however many files import it. So its top-level variables are shared by everyone.
- Imports are **live bindings**, not copies: if the module changes `export let count`, importers see the new value. They can't assign to it, though.
- `import` is hoisted: dependencies run before the first line of your file.
- Modules are strict, have their own scope, and top-level `this` is `undefined`.
- In a browser, `<script type="module">` is deferred and needs HTTP: it doesn't open from `file://`.
- Top-level `await` works, and importers wait for it.

## Re-exporting

```js
// index.js: a single front door to a folder
export { area } from "./math.js";
export * from "./strings.js";
```

Such "barrel" files are convenient but easily create circular imports and slow down tools in large projects.

## Dynamic import

`import()` is a function that loads a module on demand and returns a promise:

```js
button.onclick = async () => {
  const { openEditor } = await import("./editor.js"); // a separate file, loaded on click
  openEditor();
};
```

This is the basis of **code splitting**: users download heavy parts only when they need them.
