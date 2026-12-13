1. `MedianFinder`: the median of a growing stream, using **two heaps**: `low` is a max-heap with the smaller half, `high` a min-heap with the larger half.
   - `Add(x)`: push into `low` if it's empty or `x <= low.Peek()`, otherwise into `high`. Then rebalance so that `low` has the same number of elements as `high`, or one more.
   - `Median()`: the top of `low` if it has more elements; otherwise the average of both tops (cast to `double` before dividing).
   The program prints the median after every number and then for a stream of 100 001 numbers.
2. `LastStone(stones)`: repeatedly take the two heaviest stones; if they're equal both disappear, otherwise a stone of their difference stays. Return the weight of the last stone, or 0. A max-heap makes each round O(log n).

## Expected output

```text
5.0 10.0 5.0 4.0 5.0 6.0 7.0 7.5 8.0 7.5
50000.0
1 1 0 2
```
