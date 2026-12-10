Write `timeline(frames, easing = (t) => t)`. `frames` is an array of `{ at, ...numbers }` sorted by `at` (milliseconds). It returns a function `(time)` that gives the numbers at that moment:

- between two frames, intermediate values: the share of the way passes through `easing`;
- before the first frame and after the last, the values of that frame;
- round to 2 decimals.

## Expected output

```text
0 { x: 0, opacity: 0 }
100 { x: 0, opacity: 0 }
150 { x: 12.5, opacity: 0.25 }
200 { x: 25, opacity: 0.5 }
300 { x: 50, opacity: 1 }
350 { x: 50, opacity: 0.75 }
400 { x: 50, opacity: 0.5 }
999 { x: 50, opacity: 0.5 }
{ x: 12.5, opacity: 0.25 } { x: 5.45, opacity: 0.11 }
```
