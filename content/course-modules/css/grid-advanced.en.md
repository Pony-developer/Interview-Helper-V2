## The line everyone should know

```css
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
  gap: 16px;
}
```

"As many columns of at least 220px as fit, and share the rest". A responsive grid with no media queries. `min(220px, 100%)` protects screens narrower than 220px.

**`auto-fit` or `auto-fill`?** They differ only when there are fewer items than columns. `auto-fit` removes the empty columns, so the items stretch. `auto-fill` keeps them, so the items stay small.

## Rows nobody described

Columns and rows you listed are *explicit*. Extra ones appear by themselves: they are *implicit*, sized by `grid-auto-rows` (by default `auto`).

```css
.wall {
  grid-auto-rows: minmax(120px, auto);
  grid-auto-flow: dense;
}
```

`dense` fills holes left by large items with small ones from below. The visual order then differs from the HTML, so use it only for things like photos.

`grid-auto-flow: column` adds new **columns** instead of rows.

## Subgrid

In a row of cards, titles have different lengths, so the texts below start at different heights. A card doesn't know about its neighbors' rows. `subgrid` lets it use the parent's:

```css
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}
.card {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
}
```

Each card takes three of the parent's rows: title, text, button. Now all titles in a line are equally tall. It works in all modern browsers since 2023.

## Centering the grid itself

`justify-content` and `align-content` move the **whole grid** inside the container when it's smaller. `justify-items` moves items inside their cells.
