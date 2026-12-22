Write the tool.

- `firstBad(n, isBad)`: versions 1 … n, version 1 is good and version n is bad. Return the first bad one. `isBad` may be called at most ⌈log₂ n⌉ times.
- `runsNeeded(p, risk)`: a bug shows up in a run with probability p. How many runs without the bug do you need so that the chance of having missed it, (1 − p)ⁿ, is at most `risk`? Return the smallest n.
- `minimise(list, fails)`: `fails(list)` is true. Remove elements one at a time from left to right, whenever the rest still fails, and return what remains. In the result, no single element may be removable.

**Hint for the last one.** One pass is enough if removing an element can't make an earlier one removable. To be safe, repeat until a pass changes nothing.

## Expected output

```text
777 true
2 1000 2 true
7 44 149 1
[3,7]
[3,7]
[23,42]
```
