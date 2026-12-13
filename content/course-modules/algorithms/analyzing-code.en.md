How do you find the complexity of real code? Count how many times the **innermost** work runs, as a function of the input size.

## Loops

```csharp
for (int i = 0; i < n; i++) Work();                  // n          → O(n)

for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++) Work();              // n · n      → O(n²)

for (int i = 0; i < n; i++)
    for (int j = i; j < n; j++) Work();              // n + (n−1) + … + 1 = n(n+1)/2 → O(n²)

for (int i = 1; i < n; i *= 2) Work();               // log₂ n     → O(log n)

for (int i = 0; i < n; i++)
    for (int j = 1; j < n; j *= 2) Work();           // n · log n  → O(n log n)

for (int i = 0; i * i < n; i++) Work();              // √n         → O(√n)
```

The triangle `j = i..n` is still O(n²): half of a square is still a square.

**A loop that looks nested but isn't:** two pointers that only move forward.

```csharp
int j = 0;
for (int i = 0; i < n; i++)
    while (j < n && a[j] < a[i] + k) j++;   // j moves at most n times in total → O(n)
```

Count how many times the inner pointer moves **over the whole run**, not per outer step. This is the key to two-pointer and sliding-window solutions.

## Recursion: draw the tree

For a recursive function, draw the tree of calls, count the nodes and the work per node.

```csharp
static int Fib(int n) => n < 2 ? n : Fib(n - 1) + Fib(n - 2);
```

Each call makes two more, and the tree is about n levels deep: roughly 2ⁿ calls → **O(2ⁿ)** (more exactly O(1.618ⁿ)). With memoization every `n` is computed once → O(n).

```csharp
static void MergeSort(int[] a, int lo, int hi)   // two halves + linear merge
```

There are log n levels, and the merges on each level together touch all n elements → **O(n log n)**.

```csharp
static int BinarySearch(int[] a, int lo, int hi, int x)   // one half + O(1)
```

One call per level, log n levels → **O(log n)**.

## The master theorem, in short

For recurrences of the form `T(n) = a·T(n/b) + O(nᵈ)`:

| Case | Result | Example |
| --- | --- | --- |
| `a < bᵈ` | O(nᵈ) | `T(n) = T(n/2) + O(n)` → O(n) |
| `a = bᵈ` | O(nᵈ log n) | merge sort `2T(n/2) + O(n)` → O(n log n); binary search `T(n/2) + O(1)` → O(log n) |
| `a > bᵈ` | O(n^log_b a) | `T(n) = 4T(n/2) + O(n)` → O(n²) |

You rarely need it by name in an interview, but "the work on each level × the number of levels" covers most cases.

## Amortized analysis

Some operations are usually cheap and sometimes expensive. **Amortized** cost is the average over a long sequence.

`List<T>.Add` writes into a spare slot (O(1)). When the array is full, it allocates one twice as big and copies everything (O(n)). Over n adds the copies are `1 + 2 + 4 + … + n/2 < n`, so the total is O(n) and each add is **O(1) amortized**.

If the array grew by a fixed 10 slots instead, the copies would be `10 + 20 + 30 + … ≈ n²/20` → O(n) per add. That's why every dynamic array grows **geometrically**. You will build one in the practice.

Amortized is not the same as average-case: the amortized bound is a guarantee for every sequence of operations, with no randomness involved.

## Best, average and worst case

| Algorithm | Best | Average | Worst |
| --- | --- | --- | --- |
| Linear search | O(1) | O(n) | O(n) |
| Insertion sort | O(n) (sorted input) | O(n²) | O(n²) |
| Quicksort | O(n log n) | O(n log n) | O(n²) |
| Hash table lookup | O(1) | O(1) | O(n) (all keys collide) |

When nobody says which case, they mean the **worst** case, or the expected case for hashing and randomised algorithms. Say which one you mean.
