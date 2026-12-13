A **prefix sum** array stores, for each position, the sum of everything before it. After one O(n) pass, the sum of **any** range is a subtraction: O(1).

## Building it

```csharp
// prefix[i] = a[0] + a[1] + ... + a[i - 1];   prefix[0] = 0
var prefix = new long[a.Length + 1];
for (int i = 0; i < a.Length; i++)
    prefix[i + 1] = prefix[i] + a[i];

// the sum of a[l..r], both ends included
long Sum(int l, int r) => prefix[r + 1] - prefix[l];
```

The extra leading zero removes the special case for `l = 0`. Use `long`: sums overflow `int` quickly.

| | a[0] | a[1] | a[2] | a[3] | a[4] |
| --- | --- | --- | --- | --- | --- |
| a | 3 | −1 | 4 | 1 | 5 |
| prefix (one longer) | 0 | 3 | 2 | 6 | 7 → 12 |

`Sum(1, 3) = prefix[4] − prefix[1] = 7 − 3 = 4` = −1 + 4 + 1. ✔

**When it pays off:** many range queries on data that doesn't change. If the data changes between queries, you need a Fenwick tree or a segment tree (see the advanced structures module).

## Subarray sum equals k: prefix sums + a hash map

The sum of `a[l..r]` equals k exactly when `prefix[r + 1] − prefix[l] = k`, i.e. when an earlier prefix equals `current − k`. So walk once and count earlier prefixes in a dictionary:

```csharp
var seen = new Dictionary<int, int> { { 0, 1 } };   // the empty prefix
int sum = 0, count = 0;
foreach (var x in a)
{
    sum += x;
    int times;
    if (seen.TryGetValue(sum - k, out times)) count += times;
    seen.TryGetValue(sum, out times);
    seen[sum] = times + 1;
}
```

O(n), and it works with negative numbers, unlike the sliding window. Variants:

- **Longest** subarray with sum k: store the **first** index of each prefix sum instead of a count.
- **Equal number of 0s and 1s:** replace 0 with −1 and look for sum 0.
- **Sum divisible by k:** store prefix sums **modulo k** (careful: in C# `%` of a negative number is negative, use `((sum % k) + k) % k`).

## 2D prefix sums

For a matrix, `P[r][c]` = the sum of the rectangle from `(0,0)` to `(r−1, c−1)`:

```csharp
P[r + 1, c + 1] = grid[r, c] + P[r, c + 1] + P[r + 1, c] - P[r, c];

// the sum of the rectangle (r1,c1)..(r2,c2), inclusive
long Rect(int r1, int c1, int r2, int c2) =>
    P[r2 + 1, c2 + 1] - P[r1, c2 + 1] - P[r2 + 1, c1] + P[r1, c1];
```

The `+ P[r1, c1]` adds back the corner that was subtracted twice (inclusion–exclusion).

## Difference arrays: the reverse trick

To **add** `v` to every element of many ranges, store only the boundaries:

```csharp
var diff = new long[n + 1];
foreach (var (l, r, v) in updates)
{
    diff[l] += v;
    diff[r + 1] -= v;
}
// one prefix-sum pass turns differences back into values
long running = 0;
for (int i = 0; i < n; i++) { running += diff[i]; a[i] += running; }
```

Each update is O(1), the rebuild is O(n). Real-world uses: booking systems ("how many rooms are taken each day"), counting overlapping intervals, the maximum number of simultaneous meetings.
