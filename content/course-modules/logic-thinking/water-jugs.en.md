The puzzle with the two jugs, solved by abstraction. Strip the story: a **state** is the pair (litres in jug A, litres in jug B). A **step** is one of six actions. The question is a shortest path, and breadth-first search finds it.

Write `measure(a, b, goal)`: `a` and `b` are the sizes of the jugs, both empty at the start. Return the smallest number of steps after which one of the jugs contains exactly `goal` litres, or `-1` if it's impossible.

The six steps: fill A, fill B, empty A, empty B, pour A into B (until A is empty or B is full), pour B into A.

**Think first:** why does the search end? What's the largest number of states?

**Look back:** the last line prints which goals can be reached with jugs of 6 and 9 litres. What do these numbers have in common?

## Expected output

```text
6
1 4 0
-1
10
3 6 9
```
