Four short algorithms that interviewers love, because each replaces an obvious O(n) memory solution, or an obvious but **wrong** one, with a few lines.

## A fair shuffle: Fisher–Yates

"Shuffle a deck so that every order is equally likely." Walk from the end; swap each element with a random one from the part not fixed yet, **itself included**:

```csharp
for (int i = a.Length - 1; i > 0; i--)
{
    int j = random.Next(i + 1);          // 0 .. i
    (a[i], a[j]) = (a[j], a[i]);
}
```

O(n) time, O(1) memory. The last place gets each of n elements with the same chance, the one before it each of the n − 1 left, and so on: n · (n − 1) · … · 1 = n! equally likely paths, one for each order.

Two popular versions are wrong:

- **`j = random.Next(n)` at every step.** That makes nⁿ equally likely paths. For three cards it's 27 paths for 6 orders, and 27 doesn't divide by 6, so some orders come up more often.
- **Sorting with a random comparer.** The comparisons contradict each other: the result is biased, and `Array.Sort` may throw. `OrderBy(_ => random.Next())` is fine, because each key is generated once, but it costs O(n log n) and equal keys keep their old order.

In real code: `Random.Shared.Shuffle(array)` (.NET 8+). For anything an opponent must not predict, such as a lottery or a card game for money, use `RandomNumberGenerator.Shuffle`.

## Sampling a stream: the reservoir

"Pick k random lines of a log file whose length you don't know, reading it once." Keep the first k elements. For the i-th element after that (counting from 1), draw `j` from `0 .. i − 1`; if `j < k`, the new element replaces `kept[j]`.

```csharp
foreach (var x in stream)
{
    seen++;
    if (kept.Count < k) { kept.Add(x); continue; }
    int j = random.Next(seen);
    if (j < k) kept[j] = x;              // with probability k / seen
}
```

**Why it's fair (induction):** suppose after i − 1 elements each was kept with probability k / (i − 1). The new one enters with probability k / i. An old one is pushed out with probability k / i · 1 / k = 1 / i, so it stays with probability k / (i − 1) · (i − 1) / i = k / i. All i elements are equal again.

Uses: sampling telemetry, choosing test records from an export too big for memory, "a random node of a linked list".

## The majority element: a vote

"One value occurs in more than half of the positions. Find it with O(1) memory." The **Boyer–Moore vote** keeps a candidate and a counter: the same value adds a vote, a different one cancels a vote, and at zero the next value becomes the candidate.

```text
a:          3  3  4  2  3  3  5
candidate:  3  3  3  3  3  3  3
votes:      1  2  1  0  1  2  1
```

Every cancellation removes two **different** values. A value that fills more than half of the array can't be cancelled completely, so it survives as the candidate.

The vote only **proposes** a candidate. If the task doesn't promise that a majority exists, count the candidate in a second pass: in `[1, 2, 3]` the vote ends with 3, which is not a majority.

## The array as its own hash table

"The smallest missing positive integer, in O(n) time and O(1) extra memory." The answer lies between 1 and n + 1, so only the values 1..n matter, and each of them has a natural home: value `v` belongs at index `v − 1`. Swap values home, then find the first index whose value isn't right:

```csharp
for (int i = 0; i < a.Length; i++)
    while (a[i] >= 1 && a[i] <= a.Length && a[a[i] - 1] != a[i])
    {
        int home = a[i] - 1;
        (a[i], a[home]) = (a[home], a[i]);
    }
```

There's a `while` inside a `for`, yet it's O(n): every swap puts one value home for good, so there are at most n swaps. The check `a[a[i] - 1] != a[i]` also stops an endless swap of two equal values.

The same idea finds all duplicates or all missing numbers in `1..n`. A gentler variant doesn't move anything: it marks "v was seen" by making `a[v − 1]` negative. Both change the input, so ask whether that's allowed.

## How to recognise them

| The task says | Think of |
| --- | --- |
| "shuffle", "a random permutation" | Fisher–Yates |
| "random elements of a stream / of unknown length" | reservoir sampling |
| "occurs more than n/2 times", O(1) memory | Boyer–Moore vote (for n/3, keep two candidates) |
| "numbers from 1 to n", "missing", "duplicate", O(1) memory | the array as its own hash table, or XOR |
