One page must work on a phone, a tablet and a wide monitor. First, this line must be in the HTML, otherwise a phone pretends to be 980px wide and shrinks everything:

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

Then a **media query** applies rules only under a condition:

```css
.cards { display: grid; gap: 16px; }

@media (width >= 600px) {
  .cards { grid-template-columns: 1fr 1fr; }
}
@media (width >= 900px) {
  .cards { grid-template-columns: repeat(3, 1fr); }
}
```

`(width >= 600px)` is the new way to write `(min-width: 600px)`. You'll see both.

## Mobile first

Write the phone's styles **without** a query, then add what changes on larger screens with `min-width`. Why this way round? A phone layout is simple (everything in a column), so there's less to undo. With `max-width` you'd first build a complex layout and then take it apart.

Choose breakpoints by the **content**: make the window wider until it looks bad, and put a breakpoint there. Don't chase particular phone models.

## Other conditions

| Query | When |
| --- | --- |
| `(prefers-color-scheme: dark)` | the system theme is dark |
| `(prefers-reduced-motion: reduce)` | the person asked for less animation |
| `(hover: hover)` | there's a mouse, not just a finger |
| `(orientation: landscape)` | wider than tall |
| `print` | printing |

Conditions combine with `and`; a comma means "or"; `not` inverts.

## Often you don't need them

`flex-wrap`, `grid` with `auto-fit`, `clamp()`, `min()` and `max-width` adapt by themselves. Fewer media queries mean fewer bugs.
