Meetings are pairs `[start, end]` in minutes from midnight, in any order, possibly overlapping.

- `merge(meetings)`: merged periods in order. Meetings that touch (`[60, 90]` and `[90, 120]`) are merged too;
- `free(meetings, from, to, length)`: free gaps within `[from, to]` not shorter than `length`;
- `rooms(meetings)`: how many rooms are needed. A room freed at minute 90 may be taken at 90.

## Expected output

```text
[ [ 540, 570 ], [ 600, 750 ], [ 900, 960 ] ]
[ [ 750, 900 ], [ 960, 1080 ] ]
[] [ [ 100, 200 ] ]
2 1 0
6 [ 600, 660 ]
```
