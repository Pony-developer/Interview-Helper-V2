Prefix sums answer range-sum queries in O(1), but an update costs O(n). When the data **changes between queries**, you need a structure that does both in O(log n).

| Structure | Update | Range query | Supports |
| --- | --- | --- | --- |
| plain array | O(1) | O(n) | anything |
| prefix sums | O(n) | O(1) | sums (invertible operations) |
| sparse table | rebuild | O(1) | min, max, gcd on data that never changes; O(n log n) to build |
| **Fenwick tree** | O(log n) | O(log n) | sums, counts (invertible operations) |
| **segment tree** | O(log n) | O(log n) | sums, min, max, gcd, any associative operation; range updates with lazy propagation |
| sqrt decomposition | O(1) or O(√n) | O(√n) | simple to write, anything |

## Fenwick tree (binary indexed tree)

An array `tree[1..n]` where `tree[i]` stores the sum of a range **ending at i** whose length is the lowest set bit of i (`i & -i`). For example, `tree[12]` (binary 1100) covers 4 elements: 9..12.

```csharp
void Add(int index, long delta)               // positions are 0-based outside, 1-based inside
{
    for (int i = index + 1; i < tree.Length; i += i & -i) tree[i] += delta;
}

long PrefixSum(int index)                     // the sum of positions 0..index
{
    long sum = 0;
    for (int i = index + 1; i > 0; i -= i & -i) sum += tree[i];
    return sum;
}

long RangeSum(int from, int to) => PrefixSum(to) - (from > 0 ? PrefixSum(from - 1) : 0);
```

Each loop strips or adds one bit: at most log₂ n steps. Ten lines, tiny constants, O(n) memory.

**Counting with a Fenwick tree.** Index by **value** instead of position: `Add(value, 1)` records that a value was seen, `PrefixSum(v − 1)` counts the values seen that are smaller than v. Walking the array from the right, that's "how many smaller elements are to my right" in O(n log maxValue): inversion counting, ranking, the leaderboard "what's my place?". With large or negative values, compress them to ranks first (sort the distinct values and use their indexes).

## Segment tree

A binary tree over the array: the root covers `[0, n−1]`, each node's children cover the two halves, and leaves are single elements. Every node stores the answer for its range (sum, min, max…).

```text
                  [0..7] min 1
              /                \
        [0..3] min 2        [4..7] min 1
        /        \          /        \
   [0..1] 2   [2..3] 6  [4..5] 3   [6..7] 1
```

- **Query** `[from, to]`: if a node's range is fully inside, use its value; if it's outside, ignore it; otherwise ask both children. Any range splits into O(log n) full nodes.
- **Update** a position: change the leaf, then recompute the nodes on the way up: O(log n).
- Store it in an array of size 4n with the root at 1 and the children of `i` at `2i` and `2i + 1`.
- **Lazy propagation:** to add a value to a whole range, mark the covering nodes with a pending update and push it to the children only when a query goes deeper.

## When do interviews ask for these?

Rarely as "implement a segment tree", more often as a follow-up: "now the array can change, and there are a million queries". Recognise the shape (range queries + updates), name the structure, and know the costs. At Senior level, a Fenwick tree written from memory is a strong signal.
