## Creating elements

```js
const li = document.createElement("li");
li.className = "item";
li.textContent = userInput;        // safe: it is text, not HTML
menu.append(li);                   // to the end
```

| Method | Where |
| --- | --- |
| `el.append(x)` / `el.prepend(x)` | inside, at the end / start |
| `el.before(x)` / `el.after(x)` | outside, before / after |
| `el.replaceWith(x)` | instead |
| `el.remove()` | delete |

An element can be in one place only: inserting it again **moves** it. A copy is made by `el.cloneNode(true)`.

## Many at once

```js
const fragment = document.createDocumentFragment();
for (const name of names) {
  const li = document.createElement("li");
  li.textContent = name;
  fragment.append(li);
}
menu.append(fragment);   // one insertion instead of a thousand
```

For complex markup there is `<template>`: its content isn't shown and is cloned when needed.

## Sizes and scrolling

| | |
| --- | --- |
| `el.getBoundingClientRect()` | position relative to the window, size |
| `offsetWidth` / `clientWidth` | with the border / without it |
| `scrollHeight` | the full height of the content |
| `scrollTop` | how far it is scrolled |

Has the list been scrolled to the end? `scrollTop + clientHeight >= scrollHeight - 1`.

To find out that an element has appeared on the screen, use `IntersectionObserver` rather than scroll events. It is faster and is what lazy loading is built on. `ResizeObserver` watches sizes, `MutationObserver` watches changes in the tree.

## When the page is ready

- `<script defer>` and modules run after the HTML is parsed, in order.
- `<script async>` runs as soon as it loads, in any order (analytics).
- `DOMContentLoaded`: the tree is ready; `load`: pictures and styles too.

## What drawing consists of

Style → **layout** (sizes and positions) → **paint** → **composite**. Changing `width` starts everything from layout; changing `transform` or `opacity` needs only the last step. That is why animations should use them.
