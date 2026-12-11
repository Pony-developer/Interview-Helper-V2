`display: flex` puts an element's **children** in a row. The parent is called the *flex container*, its children are *flex items*.

```css
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
```

## Two axes

The **main axis** is the direction the items go: `flex-direction: row` (left to right, the default) or `column` (top to bottom). The **cross axis** is perpendicular to it.

| Property | Aligns along | Values |
| --- | --- | --- |
| `justify-content` | the main axis | `start`, `center`, `end`, `space-between`, `space-around`, `space-evenly` |
| `align-items` | the cross axis | `stretch` (default), `center`, `start`, `end`, `baseline` |
| `align-self` | the cross axis, one item | the same |

Change the direction to `column`, and the axes swap: now `justify-content` works vertically. This is the main source of confusion.

## The most useful recipes

**Center anything**, horizontally and vertically:

```css
.parent { display: flex; justify-content: center; align-items: center; }
```

**Push one item to the end.** An `auto` margin takes all the free space:

```css
.nav .login { margin-left: auto; }
```

**Space between**: `gap`, with no margins and no extra space at the edges.

## Good to know

- Items become blocks: a `span` in flex accepts width and height.
- By default items stretch to the same height. That's how columns became equal for free.
- `justify-items` and `justify-self` **don't work** in flex. Use `auto` margins.
- `order: -1` moves an item to the front, but only for the eyes: Tab and screen readers follow the HTML.
