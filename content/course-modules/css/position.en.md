| `position` | Leaves the flow? | Moves relative to |
| --- | --- | --- |
| `static` (default) | no | doesn't move |
| `relative` | no, its place stays | its own place |
| `absolute` | yes | the nearest positioned ancestor |
| `fixed` | yes | the window |
| `sticky` | no | sticks while scrolling, within its parent |

Move with `top`, `right`, `bottom`, `left`. `inset: 0` sets all four to zero.

## The main pair

`absolute` looks for the nearest ancestor whose position is **not static**. If there's none, it uses the page. So give the parent `relative`:

```css
.card { position: relative; }
.card .badge {
  position: absolute;
  top: 8px;
  right: 8px;
}
```

To cover the whole parent: `position: absolute; inset: 0`. To center:

```css
.center { position: absolute; inset: 0; margin: auto; width: 200px; height: 100px; }
.center2 { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); }
```

The second one works for any size: 50% goes to the middle of the parent, then back by half of **its own** size.

## Sticky

```css
th { position: sticky; top: 0; }
```

It scrolls as usual until it reaches `top: 0`, then sticks. If it doesn't work, check:

1. Is `top` (or another side) set?
2. Does some ancestor have `overflow: hidden` or `auto`? Then it sticks inside that ancestor.
3. Is the parent taller than the element? It can't leave its parent.
4. In flex and grid the item is stretched to the full height. Add `align-self: start`.

## Fixed has a catch

`fixed` is relative to the window, unless an ancestor has `transform`, `filter`, `perspective` or `backdrop-filter`. Then it's relative to that ancestor. That's why people put modals at the end of `body`, or use `<dialog>`.
