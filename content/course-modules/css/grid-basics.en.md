Flexbox lays things out in **one** direction. Grid works in **two**: columns and rows at once.

```css
.gallery {
  display: grid;
  grid-template-columns: 200px 1fr 1fr;
  gap: 16px;
}
```

Three columns: the first is 200px, the other two share the rest equally. Children fill the cells one by one, from left to right, and new rows appear as needed.

## Sizes of columns

| Value | Means |
| --- | --- |
| `1fr` | one share of the free space |
| `auto` | by content |
| `minmax(200px, 1fr)` | from 200px up to one share |
| `repeat(3, 1fr)` | three equal columns |

`1fr` has the same trap as flex: a column won't get narrower than its content. If something long blows the grid up, use `minmax(0, 1fr)`.

## Placing an item by lines

Grid lines are numbered from 1. Three columns have four lines.

```css
.hero { grid-column: 1 / 4; }
.wide { grid-column: span 2; }
.full { grid-column: 1 / -1; }
.tall { grid-row: span 2; }
```

From line 1 to line 4; two columns wide; from the first line to the **last**; two rows tall.

## Alignment

| | The whole container | One item |
| --- | --- | --- |
| horizontally in the cell | `justify-items` | `justify-self` |
| vertically in the cell | `align-items` | `align-self` |
| both | `place-items` | `place-self` |

The shortest way to center anything in CSS:

```css
.parent { display: grid; place-items: center; }
```

## Flex or Grid?

A row or a column of items whose sizes come **from the content**: flex (a menu, buttons, tags). A layout you draw **in advance**: grid (a page, cards, a form). They work well together: a page on grid, the menu inside on flex.
