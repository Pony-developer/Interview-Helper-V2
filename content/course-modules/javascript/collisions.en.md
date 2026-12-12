A tiny game world. Write:

- `hitsRect(point, rect)`, `hitsCircle(point, circle)` (borders count as inside);
- `overlap(a, b)` for two rectangles `{ x, y, w, h }` (touching edges don't overlap);
- `step(world)`: moves every ball by its speed `{ vx, vy }`, makes it bounce off the walls of the world (`width`, `height`; the ball has a radius `r`) by turning the speed around, and returns the **new** world plus the list of pairs of balls that touch or overlap after the move, as `"a-b"` with the ids in alphabetical order.

## Expected output

```text
true false
true false
true false
1 b(22,25) a(38,25) c(87,40) []
2 b(34,25) a(26,25) c(82,35) [ 'a-b' ]
3 b(46,25) a(14,25) c(77,30) []
```
