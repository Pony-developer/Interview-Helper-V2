Without any layout CSS, elements go in the **normal flow**: blocks one under another, inline elements along the line, like words.

| | `block` | `inline` | `inline-block` |
| --- | --- | --- | --- |
| Examples | `div`, `p`, `h1`, `li` | `span`, `a`, `strong` | `button`, `input` |
| New line | yes | no | no |
| Width by default | all available | by content | by content |
| `width`, `height` | work | **don't work** | work |
| Vertical margin | works | **doesn't work** | works |

Why doesn't `a { width: 200px }` work? A link is inline. Give it `display: inline-block` or `block`.

`img` is inline but with a size. That's why there's a small **gap under an image**: it stands on the text line like a letter, leaving room for the tails of `g` and `y`. Fix: `img { display: block; }`.

Two inline-blocks of 50% don't fit side by side because the space between the tags in the HTML is a real space character. Use flex instead.

## Three ways to hide

| | Takes up space | Can be clicked | Screen reader |
| --- | --- | --- | --- |
| `display: none` | no | no | doesn't read |
| `visibility: hidden` | **yes** | no | doesn't read |
| `opacity: 0` | **yes** | **yes** | **reads** |

To hide something from the eyes but leave it for screen readers (a label of an icon button), use a class that's usually called `visually-hidden` or `sr-only`:

```css
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
```

`display: contents` removes an element's own box and leaves its children, as if they were in its parent.
