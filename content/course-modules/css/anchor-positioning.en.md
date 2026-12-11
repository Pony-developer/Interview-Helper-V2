A tooltip, a menu or a hint must stand next to a button. Before, it needed JavaScript that measured positions on every scroll. Now CSS can tie one element to another.

```css
.btn { anchor-name: --menu-btn; }

.menu {
  position: absolute;
  position-anchor: --menu-btn;
  position-area: bottom span-right;
  margin-top: 4px;
}
```

`position-area` is a 3×3 grid around the anchor: `top`, `bottom`, `left`, `right`, `center`, and combinations such as `top left` or `bottom span-right` (below, starting at the anchor and going right).

## Precise edges

```css
.tip {
  position: absolute;
  position-anchor: --target;
  bottom: anchor(top);
  left: anchor(center);
  translate: -50% -8px;
  width: anchor-size(width);
}
```

`anchor(top)` is the position of the anchor's top edge; `anchor-size(width)` its width: a dropdown as wide as its field.

## When there's no room

```css
.menu {
  position-try-fallbacks: flip-block, flip-inline;
}
```

If the menu doesn't fit below, the browser tries above; then on the other side.

## With popover

The best pair: `popover` gives showing, hiding and the top layer; anchors give the place.

```html
<button popovertarget="m" style="anchor-name: --m">Menu</button>
<div id="m" popover style="position-anchor: --m; position-area: bottom">…</div>
```

Support: Chrome and Edge since 2024, Safari since 2025; Firefox is working on it. Wrap in `@supports (anchor-name: --a)` and give a simple fallback.
