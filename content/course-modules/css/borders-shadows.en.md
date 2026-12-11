## Borders

```css
.card {
  border: 1px solid silver;
  border-left: 4px solid teal;
  border-radius: 12px;
}
```

`solid`, `dashed`, `dotted`, `double`. Without a style the border isn't drawn, because the default style is `none`.

`border-radius`: `50%` turns a square into a circle; `999px` makes a pill of any button. Four values go clockwise from the top left corner. If a child's background sticks out of the rounded corners, add `overflow: hidden` (or `clip`) to the parent.

Nested corners look right when the inner radius = the outer radius − the padding.

## Shadows

```css
.card {
  box-shadow: 0 4px 12px rgb(0 0 0 / 15%);
}
```

The order: right, down, blur, (spread), color. Add `inset` for an inner shadow. Several shadows go through commas; two soft ones look more natural than one harsh one:

```css
.card {
  box-shadow:
    0 1px 2px rgb(0 0 0 / 10%),
    0 8px 24px rgb(0 0 0 / 10%);
}
.ring { box-shadow: 0 0 0 3px gold; }
```

The last one, with no blur and only spread, is a ring. It follows the corners and takes no space.

`text-shadow` works on text (no spread). `filter: drop-shadow(...)` follows the shape of a transparent PNG or SVG, while `box-shadow` follows the rectangle.

## A trick: hover without a jump

Adding a border on hover makes the block grow and the page jump. Add a **transparent** border from the start, then change only its color:

```css
.btn { border: 2px solid transparent; }
.btn:hover { border-color: teal; }
```
