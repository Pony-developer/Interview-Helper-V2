A tooltip, a sticky header, "load more" at the bottom of a list: these are all problems about sizes and coordinates. They are confusing because there are two coordinate systems and a dozen properties with nearly the same names.

## The size of an element

From the outer edge to the content: border → scrollbar → padding → content.

| Property | What it includes |
| --- | --- |
| `offsetWidth` / `offsetHeight` | everything with the border |
| `clientWidth` / `clientHeight` | content and padding, without the border and the scrollbar |
| `scrollWidth` / `scrollHeight` | like `client…`, but with the **invisible** scrolled part |
| `clientTop` / `clientLeft` | the thickness of the border |

They are all read-only whole numbers. `getBoundingClientRect()` gives fractions. A hidden element (`display: none`) has zeros everywhere, so you can't measure it in advance.

Don't calculate with `getComputedStyle(el).width`: it is a string (`"200px"` or even `"auto"`), and it depends on `box-sizing`.

## Scrolling

```js
// how much is left to the bottom
const left = el.scrollHeight - el.scrollTop - el.clientHeight;
if (left < 50) loadMore();

el.scrollTop = el.scrollHeight;                       // to the very end
el.scrollBy({ top: 100, behavior: "smooth" });        // relative
el.scrollTo({ top: 0, behavior: "smooth" });          // absolute
item.scrollIntoView({ block: "nearest" });            // show the element
```

`scrollTop` may be a fraction, so the test `left === 0` is unreliable: leave a small margin.

To stop the page from scrolling under a dialog, people set `overflow: hidden` on `body`. The scrollbar disappears, and the page jumps sideways. `scrollbar-gutter: stable` in CSS fixes that.

## The size of the window

- `document.documentElement.clientWidth` is the width without the scrollbar: exactly the room there is for content.
- `window.innerWidth` includes the scrollbar.
- `window.scrollY` is how far the page is scrolled.

## Two coordinate systems

| | Relative to the window | Relative to the document |
| --- | --- | --- |
| Mouse events | `clientX`, `clientY` | `pageX`, `pageY` |
| An element | `getBoundingClientRect()` | add `scrollX` / `scrollY` |
| The matching style | `position: fixed` | `position: absolute` in `body` |

Window coordinates change while you scroll, document coordinates don't.

```js
function pageCoords(el) {
  const box = el.getBoundingClientRect();
  return { top: box.top + window.scrollY, left: box.left + window.scrollX };
}
```

## A tooltip that stays inside the window

```js
function placeTooltip(tip, target) {
  const box = target.getBoundingClientRect();
  let left = box.left + (box.width - tip.offsetWidth) / 2;
  let top = box.top - tip.offsetHeight - 5;            // above
  const max = document.documentElement.clientWidth - tip.offsetWidth;
  left = Math.max(0, Math.min(left, max));
  if (top < 0) top = box.bottom + 5;                   // no room: below
  tip.style.position = "fixed";
  tip.style.left = `${left}px`;
  tip.style.top = `${top}px`;
}
```

`document.elementFromPoint(x, y)` answers the opposite question: which element is visible at this point of the window.

## Don't make the browser calculate twice

Reading any of these sizes after changing styles forces the browser to recalculate the layout **immediately**. In a "change, then read" loop that means hundreds of recalculations. Read everything first, then change.

Read more: [Element size and scrolling](https://javascript.info/size-and-scroll), [Coordinates](https://javascript.info/coordinates).
