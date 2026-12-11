CSS alone can make a site impossible to use for some people. A checklist:

1. **Contrast**: 4.5:1 for text, 3:1 for large text, icons and field borders.
2. **Focus is visible**: never `outline: none` without a replacement.
3. **Not by color alone**: an error is red **and** has an icon or text.
4. **Text can grow**: sizes in `rem`, no fixed heights. At 200% zoom nothing is lost.
5. **Less motion**: `prefers-reduced-motion`.
6. **Click targets**: at least 24×24px, better 44×44px.
7. **The order on the screen = the order in the HTML**: `order`, `row-reverse` and `grid-area` move things only visually; Tab follows the HTML.
8. **Hiding correctly**: `display: none` hides from everyone, `.visually-hidden` only from the eyes.

## A skip link

The first thing on the page is a link that jumps to the content, so keyboard users don't press Tab through the whole menu. It's invisible until focused:

```css
.skip {
  position: absolute;
  top: -100px;
}
.skip:focus {
  top: 8px;
}
```

## System settings

```css
@media (prefers-contrast: more) {
  .card { border: 2px solid; }
}
@media (forced-colors: active) {
  .btn { border: 1px solid ButtonText; }
}
```

`forced-colors` is Windows' high contrast mode: it replaces all your colors and removes shadows and backgrounds. A button drawn with only a background loses its edges, so give it a border (a transparent one becomes visible there).

## CSS that changes meaning

`list-style: none` takes the list role away in Safari; `display: block` on a `table` takes away the table's. `text-transform: uppercase` may be read out letter by letter.
