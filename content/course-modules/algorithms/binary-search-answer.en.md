Some of the most elegant interview solutions binary search not an array but the **space of possible answers**.

## The pattern

"Find the **minimum** X such that something is possible" (or the maximum X such that…), when:

1. you can write `bool Feasible(X)` that checks a candidate answer, usually greedily in O(n);
2. feasibility is **monotonic**: if X works, every bigger X works too (or every smaller one, for maximums).

Then the answers look like `false false false true true true…` and you binary search for the first `true`. Total: O(n · log(range)).

## Example: ship packages within D days

Packages with weights `w` must go in order; each day the ship takes packages until the next one doesn't fit. What's the smallest capacity that delivers everything in D days?

- The answer is at least `max(w)` (every package must fit) and at most `sum(w)` (everything in one day).
- `DaysNeeded(capacity)` is a greedy O(n) simulation.
- A bigger ship never needs more days: monotonic.

```csharp
int lo = weights.Max(), hi = weights.Sum();
while (lo < hi)
{
    int mid = lo + (hi - lo) / 2;
    if (DaysNeeded(weights, mid) <= days) hi = mid;   // feasible: try smaller
    else lo = mid + 1;                                // not feasible: need bigger
}
return lo;
```

Trying every capacity from `max` to `sum` would be O(n · sum); this is O(n · log sum).

## The same pattern, different stories

| Problem | X | Feasible(X) |
| --- | --- | --- |
| split an array into k parts minimising the largest sum | the largest allowed sum | greedy count of parts ≤ k |
| Koko eating bananas within h hours | eating speed | `Σ ceil(pile / speed) ≤ h` |
| the minimum days to make m bouquets | the day | count adjacent bloomed flowers |
| place k routers to maximise the minimum distance | the minimum distance | greedily place on sorted positions, count ≥ k |
| the k-th smallest in a multiplication table | a value v | count of entries ≤ v is ≥ k |
| the largest integer square root | r | `r * r <= n` |
| scheduling jobs on m machines | the maximum load | greedy assignment |

## How to recognise it

- The question says "minimum possible maximum" or "maximum possible minimum".
- Checking a given answer is much easier than finding the answer.
- The answer is a number in a known range, often up to 10⁹, which is too many to try one by one but only about 30 binary search steps.

## Pitfalls

- **Pick the range carefully.** The low end must be a valid candidate or below it; the high end must be feasible.
- **Overflow** in the feasibility check: sums of a hundred thousand numbers near a million need `long`.
- **Floating answers:** loop a fixed number of times (see the previous lecture).
- **Prove monotonicity** to yourself before coding; if feasibility isn't monotonic, binary search silently gives wrong answers.
