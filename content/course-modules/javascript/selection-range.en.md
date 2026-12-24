When a user selects text, the browser stores it as a **Range**: two points in the tree, a start and an end. Editors, comments on a fragment, a "copy" button and highlighting of search results are all built on it.

## A point is a node and an offset

- in a **text** node the offset is the number of a character;
- in an **element** it is the number of a child node.

```js
// <p id="p">Hello, <b>world</b></p>
const p = document.getElementById("p");
const range = new Range();
range.setStart(p.firstChild, 2);              // "He|llo, "
range.setEnd(p.querySelector("b").firstChild, 3); // "wor|ld"
console.log(range.toString());                // llo, wor
```

There are shortcuts: `range.selectNode(el)` covers an element with its tag, `range.selectNodeContents(el)` only its contents.

## What a range can do

| Method | Action |
| --- | --- |
| `cloneContents()` | a copy in a `DocumentFragment` |
| `extractContents()` | cut out |
| `deleteContents()` | delete |
| `insertNode(node)` | insert at the start |
| `surroundContents(el)` | wrap; an error if the range crosses the edge of a tag |
| `getBoundingClientRect()` | where it is on the screen (for a floating toolbar) |

## The user's selection

```js
document.addEventListener("selectionchange", () => {
  const selection = document.getSelection();
  if (selection.isCollapsed) return hideToolbar();   // only a cursor
  const box = selection.getRangeAt(0).getBoundingClientRect();
  showToolbar(box.left, box.top);
});
```

- `anchorNode` / `focusNode`: where the selection was **begun** and where it ended. If the user dragged from right to left, `focus` comes before `anchor`, while in a `Range` the start is always before the end.
- `selection.toString()` gives the text.
- To select something yourself: `selection.removeAllRanges()`, then `selection.addRange(range)`. Or, in short, `selection.selectAllChildren(el)`.

## Form fields live separately

There are no nodes inside `input` and `textarea`, so they have properties of their own:

```js
const { selectionStart: from, selectionEnd: to } = area;
area.setRangeText(`**${area.value.slice(from, to)}**`, from, to, "end"); // bold in Markdown
area.focus();
area.select();   // select everything
```

`setRangeText` changes the text and places the cursor. If you simply assign `value`, the cursor jumps to the end.

## Forbid or highlight

- `user-select: none` in CSS removes selection where it gets in the way (buttons, drag handles). Don't forbid selecting the text itself: it annoys people and protects nothing.
- To **highlight** search results you needn't change the DOM. The CSS Custom Highlight API paints ranges directly:

```js
CSS.highlights.set("found", new Highlight(range1, range2));
// ::highlight(found) { background: gold; }
```

## Copying

A "copy" button doesn't need to select anything: `await navigator.clipboard.writeText(text)`. It works only over HTTPS and after a user's action.

Read more: [Selection and Range](https://javascript.info/selection-range).
