## The order of Tab

Tab follows the order of elements in the DOM. Don't reorder visually with CSS what goes in a different order in the markup, and don't use a positive `tabindex`.

| `tabindex` | Meaning |
| --- | --- |
| none | as the element decides (buttons yes, divs no) |
| `0` | joins the Tab order where it stands |
| `-1` | not in the Tab order, but can be focused with `el.focus()` |
| `1` and more | jumps ahead of everything: don't |

## A dialog

1. On opening, remember the active element and move the focus inside.
2. While it's open, Tab cycles inside (a **focus trap**), and Escape closes it.
3. On closing, return the focus to the element that opened it.

The native `<dialog>` opened with `showModal()` does points 1 and 2 by itself, and makes the rest of the page inert.

```js
let opener = null;
function openDialog(dialog) {
  opener = document.activeElement;
  dialog.showModal();
}
function closeDialog(dialog) {
  dialog.close();
  opener?.focus();
}
```

## A roving tabindex

In a group (tabs, a toolbar, a list of options) Tab enters the group **once**, and the arrows move inside it. Only the current element has `tabindex="0"`; the rest have `-1`.

```js
function onKey(event, items, current) {
  const moves = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  let next = current;
  if (event.key in moves) next = (current + moves[event.key] + items.length) % items.length;
  if (event.key === "Home") next = 0;
  if (event.key === "End") next = items.length - 1;
  if (next === current) return current;
  event.preventDefault();
  items[current].tabIndex = -1;
  items[next].tabIndex = 0;
  items[next].focus();
  return next;
}
```

## In an SPA

After a page change in an SPA, move the focus to the new heading (`<h1 tabindex="-1">`) and update `document.title`. Otherwise a screen reader user doesn't learn that anything has happened.

## Don't forget visible focus

```css
:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
```

`:focus-visible` shows the frame for the keyboard and hides it on a mouse click: a compromise everyone is happy with.
