The most visual way to make a layout. Name the parts, then "draw" them:

```css
.page {
  display: grid;
  grid-template-columns: 220px 1fr;
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    "head head"
    "side main"
    "foot foot";
  min-height: 100dvh;
}
header { grid-area: head; }
aside  { grid-area: side; }
main   { grid-area: main; }
footer { grid-area: foot; }
```

Each string is a row, each word is a column. A repeated word joins cells. A dot `.` is an empty cell.

Rules:

- every row has the same number of words;
- an area is always a **rectangle**: an L-shape makes the whole property invalid;
- names are written without quotes in `grid-area`.

## A phone version in five lines

```css
@media (max-width: 600px) {
  .page {
    grid-template-columns: 1fr;
    grid-template-areas: "head" "main" "side" "foot";
  }
}
```

The children's rules don't change at all. Note that `side` moved below `main`, but only visually.

## Overlapping

Two items can be in the same cell. That's an easy way to put text on a picture without `position`:

```css
.card { display: grid; }
.card > * { grid-area: 1 / 1; }
```

Whoever is later in the HTML is on top; `z-index` works for grid items without `position`.
