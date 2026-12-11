```css
body {
  font-family: "Inter", system-ui, sans-serif;
  font-size: 1rem;
  font-weight: 400;
  line-height: 1.5;
}
```

`font-family` is a list: the browser takes the first font it has. Always end it with a generic family: `serif`, `sans-serif`, `monospace`, `system-ui` (the system's own font).

## Your own font

```css
@font-face {
  font-family: "Inter";
  src: url("inter.woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
}
```

- **WOFF2** is enough today.
- `font-weight: 100 900` means a *variable font*: one file with all weights.
- `font-display: swap` shows the text in a spare font right away. Without it the text may be invisible for up to three seconds.
- Make sure the font has Ukrainian letters (`ґ`, `є`, `і`, `ї`), or those letters will come from another font.

## Weight and style

`400` is `normal`, `700` is `bold`. If the font has no such weight, the browser takes the nearest or draws a fake bold. `font-style: italic`.

## The shorthand

```css
h1 { font: italic 700 2rem/1.2 Georgia, serif; }
```

The order is style, weight, size/line-height, family. Size and family are required. Careful: everything you don't mention is **reset** to normal.

## Numbers

`font-variant-numeric: tabular-nums` makes all digits the same width. Use it for prices and timers so they don't jump.
