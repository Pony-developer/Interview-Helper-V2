A list of `count` rows of height `rowHeight` is shown in a box of height `viewport`, scrolled by `scrollTop`. Write `visibleRange({ count, rowHeight, viewport, scrollTop, overscan = 2 })`, which returns:

- `start` and `end`: the indexes of the first row to draw and the one after the last (`end` isn't included), with `overscan` extra rows on both sides, but within `0 … count`;
- `top`: the empty space above the first drawn row, in pixels;
- `bottom`: the empty space below the last drawn row.

`scrollTop` may be beyond the end (a quick fling), and `count` may be 0.

## Expected output

```text
0 { start: 0, end: 12, top: 0, bottom: 299640 }
15 { start: 0, end: 13, top: 0, bottom: 299610 }
1000 { start: 31, end: 46, top: 930, bottom: 298620 }
299700 { start: 9988, end: 10000, top: 299640, bottom: 0 }
999999 { start: 9997, end: 10000, top: 299910, bottom: 0 }
{ start: 0, end: 5, top: 0, bottom: 0 }
{ start: 0, end: 0, top: 0, bottom: 0 }
```
