Big O describes **how the running time (or memory) grows** when the input grows. It ignores constant factors and small terms, because for large inputs the shape of the curve is all that matters.

## The three bounds

| Notation | Meaning | In words |
| --- | --- | --- |
| `O(g)` | `f(n) ≤ c·g(n)` for large n | grows **no faster** than g (upper bound) |
| `Ω(g)` | `f(n) ≥ c·g(n)` for large n | grows **no slower** than g (lower bound) |
| `Θ(g)` | both at once | grows **exactly like** g (tight bound) |

In interviews people say "O" and mean the tight bound: "binary search is O(log n)". That's fine in conversation, but know the difference: technically binary search is also O(n), because O is only an upper bound.

**Bounds are not cases.** Best, average and worst case are *different functions*, and each of them can be described with O, Ω or Θ. Quicksort's worst case is Θ(n²), its average case is Θ(n log n).

## The common classes

| Class | Name | Typical example | n = 10⁶ |
| --- | --- | --- | --- |
| O(1) | constant | array index, `Dictionary` lookup | 1 |
| O(log n) | logarithmic | binary search, balanced tree | 20 |
| O(√n) | root | checking a prime by trial division | 1 000 |
| O(n) | linear | one pass over an array | 10⁶ |
| O(n log n) | linearithmic | good sorting | 2·10⁷ |
| O(n²) | quadratic | all pairs, bubble sort | 10¹² |
| O(n³) | cubic | all triples, naive matrix multiply | 10¹⁸ |
| O(2ⁿ) | exponential | all subsets | forget it |
| O(n!) | factorial | all permutations | forget it |

A modern machine does roughly **10⁸–10⁹ simple operations per second**. So 10¹² operations is a quarter of an hour at best, and an O(n²) algorithm on a million records will not pass.

## The rules

1. **Drop constants:** `5n + 3` → O(n). `n/2` → O(n).
2. **Keep the dominant term:** `n² + n log n + 100` → O(n²).
3. **Sequential blocks add:** O(n) then O(n log n) → O(n log n).
4. **Nested blocks multiply:** a loop of n with an O(log n) body → O(n log n).
5. **Different inputs keep different letters:** loops over `n` customers and `m` orders → O(n + m) one after another, O(n·m) nested. Don't collapse them into n².
6. **The base of a log doesn't matter:** log₂ n and log₁₀ n differ by a constant factor.

## Hidden costs in C#

A line of code is not always O(1):

```csharp
list.Contains(x);          // O(n): a linear scan
list.Insert(0, x);         // O(n): shifts every element
list.RemoveAt(0);          // O(n): the same
s = s + "x";               // O(length): strings are immutable, a new one is created
items.OrderBy(x => x);     // O(n log n)
items.Count();             // O(1) for ICollection, O(n) for a plain IEnumerable
dict.ContainsKey(k);       // O(1) on average
set.Add(x);                // O(1) on average (HashSet)
sortedSet.Add(x);          // O(log n): a red-black tree
```

The classic trap: `list.Contains` inside a loop. It looks like one loop, but it's O(n²).

```csharp
// O(n·m)
var common = a.Where(x => b.Contains(x)).ToList();      // b is a List

// O(n + m)
var bSet = new HashSet<int>(b);
var common2 = a.Where(x => bSet.Contains(x)).ToList();
```

## Memory complexity

Count the **extra** memory the algorithm needs, not the input itself:

- a few variables: O(1);
- a copy of the array, a `HashSet` of all elements: O(n);
- an n × n table: O(n²);
- recursion: the depth of the call stack. A recursion `n` levels deep needs O(n) memory even if it creates nothing.

There is usually a **trade-off**: a hash set buys O(n) time with O(n) memory. Say it out loud in an interview: "I can do it in O(1) memory and O(n²) time, or O(n) time with a hash set and O(n) memory".
