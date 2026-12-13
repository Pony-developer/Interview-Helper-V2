Most "use a hash map" solutions follow one of a handful of patterns. Learn to see them.

## 1. "Have I seen it?" (a set)

Duplicates, cycles, "contains", visited cells.

```csharp
static bool HasDuplicate(int[] a)
{
    var seen = new HashSet<int>();
    foreach (var x in a) if (!seen.Add(x)) return true;
    return false;
}
```

O(n) time, O(n) memory. The alternative, sorting and comparing neighbours, is O(n log n) time but O(1) extra memory. Mention both.

## 2. "Where did I see it?" (value → index)

**Two Sum**: return the indexes of two numbers that add up to `target` (unsorted input).

```csharp
static int[] TwoSum(int[] a, int target)
{
    var index = new Dictionary<int, int>();
    for (int i = 0; i < a.Length; i++)
    {
        int j;
        if (index.TryGetValue(target - a[i], out j)) return new[] { j, i };
        index[a[i]] = i;           // after the check: a number can't pair with itself
    }
    return null;
}
```

The most famous interview problem. Look up the **complement** before inserting the current element.

## 3. Counting (value → count)

Frequencies, "most common", "is it a permutation", "first unique".

```csharp
var count = new Dictionary<string, int>();
foreach (var w in words)
{
    int c;
    count.TryGetValue(w, out c);
    count[w] = c + 1;
}
var top = count.OrderByDescending(kv => kv.Value).ThenBy(kv => kv.Key).Take(3);
```

For a small fixed alphabet, `int[26]` or `int[128]` is faster than a dictionary.

## 4. Grouping (key → list)

Choose a key such that items that belong together share it:

| Group | Key |
| --- | --- |
| anagrams | sorted letters, or the 26 counts joined into a string |
| words by length | `word.Length` |
| points on the same line through the origin | the reduced fraction `y/g, x/g` |
| emails of one person | the normalised address |
| shifted strings (`abc`, `bcd`) | the differences between neighbouring letters |

## 5. Prefix state (state → count or first index)

Store something about every prefix and look up "the prefix I need": subarray sum equals k, the longest subarray with equal 0s and 1s, "is there a subarray whose sum is a multiple of k". You met this in the prefix sums lecture.

## 6. Set-of-starts for sequences

**Longest consecutive sequence** in an unsorted array in O(n): put everything in a set, and start counting only from numbers that have no predecessor (`x − 1` not in the set). Each number is then visited at most twice.

## 7. Caching (memoization)

A dictionary from arguments to results turns exponential recursion into polynomial time. It's the foundation of dynamic programming, later in the course.

```csharp
static Dictionary<int, long> memo = new Dictionary<int, long>();
static long Fib(int n)
{
    if (n < 2) return n;
    long r;
    if (memo.TryGetValue(n, out r)) return r;
    return memo[n] = Fib(n - 1) + Fib(n - 2);
}
```

## Talking about it in an interview

- State the trade-off: "a hash set gives O(n) time but O(n) memory".
- Say "average" or "expected" O(1), and know why the worst case is O(n).
- If the interviewer asks for O(1) memory, think of sorting, two pointers, or using the input array itself as the table (marking `a[|x|]` negative, for values in `1..n`).
