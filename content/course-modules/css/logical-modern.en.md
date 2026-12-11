In Arabic and Hebrew people read from right to left, so "left margin" is wrong there. **Logical** properties speak of the start and the end of text:

| Physical | Logical |
| --- | --- |
| `margin-left` | `margin-inline-start` |
| `padding-left` + `padding-right` | `padding-inline` |
| `padding-top` + `padding-bottom` | `padding-block` |
| `width`, `height` | `inline-size`, `block-size` |
| `left: 0; right: 0` | `inset-inline: 0` |
| `text-align: left` | `text-align: start` |
| `border-top-left-radius` | `border-start-start-radius` |

*Inline* is along the line of text, *block* is across it. With `dir="rtl"` everything mirrors by itself. Even for one language they're handy: `padding-inline: 16px` is shorter than two lines.

## Useful new things

**Popups without JavaScript.** The HTML attribute `popover` opens by a button with `popovertarget`, closes with Esc, and is always on top. **Anchor positioning** puts it next to the button:

```css
.btn { anchor-name: --menu; }
.menu {
  position-anchor: --menu;
  position-area: bottom;
  position-try-fallbacks: flip-block;
}
```

The last line flips it up if there's no room below.

**Appearing from `display: none`:**

```css
.menu {
  opacity: 1;
  transition: opacity 200ms, display 200ms allow-discrete;
  @starting-style { opacity: 0; }
}
```

**Less known but useful:**

| Property | What for |
| --- | --- |
| `inset: 0` | all four sides at once |
| `accent-color` | color of checkboxes |
| `scrollbar-gutter: stable` | the page doesn't jump when the scrollbar appears |
| `scroll-margin-top: 80px` | a sticky header doesn't cover the heading after a click on `#link` |
| `overscroll-behavior: contain` | scrolling a window doesn't scroll the page |
| `text-box: trim-both cap alphabetic` | cuts the empty space above and below letters |
| `sibling-index()` | the element's number, for delays (new, not everywhere) |
