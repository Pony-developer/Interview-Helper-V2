Cells live on an endless field. A live cell (`#`) with two or three live neighbours survives; an empty one with exactly three neighbours comes to life; the rest die. Each cell has 8 neighbours.

Write `life(rows, generations)`, where the field is an array of strings. Only what's **inside** the given rectangle is shown, but cells beyond its borders live too. Hint: keep a `Set` of live cells, not a grid.

## Expected output

```text
.....
..#..
...#.
.###.
.....
[ '.#.' ] [ '###' ]
##/## [ '.' ]
```
