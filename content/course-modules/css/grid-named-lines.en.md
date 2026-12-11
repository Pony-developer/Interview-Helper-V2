## Named lines

```css
.page {
  display: grid;
  grid-template-columns:
    [full-start] minmax(16px, 1fr)
    [content-start] minmax(0, 720px) [content-end]
    minmax(16px, 1fr) [full-end];
}
.page > * { grid-column: content; }
.page > .wide { grid-column: full; }
```

A name in brackets marks a line. `content-start` and `content-end` together create an area called `content`, so `grid-column: content` is enough. This is the most popular way to lay out articles with full-width blocks.

## Columns first

```css
.list {
  display: grid;
  grid-template-rows: repeat(4, auto);
  grid-auto-flow: column;
}
```

Items now fill the first column from top to bottom, then the next one: a phone book, a sitemap.

## Sizes from content

| Value | Means |
| --- | --- |
| `auto` | by content, but stretches if there's space |
| `min-content` | the narrowest possible |
| `max-content` | the content on one line |
| `fit-content(300px)` | by content, but not more than 300px |

```css
.app { grid-template-columns: fit-content(250px) 1fr; }
```

A sidebar that is as wide as its menu, up to 250px.

## The shorthand

```css
.card {
  grid-template:
    "img  title" auto
    "img  text"  1fr / 120px 1fr;
}
```

Areas with row heights, and column widths after the slash. Compact, but harder to read: use it once you're comfortable.

## Masonry

A "Pinterest" layout, where items of different heights fill holes, is being added to CSS as part of Grid. Until it works everywhere, use `columns`, or grid with `grid-auto-flow: dense`.
