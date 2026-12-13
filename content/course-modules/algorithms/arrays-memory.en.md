The array is the most important data structure: it's what memory looks like. Almost every other structure is built on top of arrays or of nodes with references.

## An array is a block of memory

`new int[5]` reserves 5 × 4 bytes **in a row**. The address of `a[i]` is `start + i × 4`, so reading or writing any element is **O(1)**, no matter how big the array is. That's called *random access*.

Neighbouring elements also sit in the same CPU cache line, so walking an array from left to right is very fast in practice. A linked list with the same Big O is often several times slower because its nodes are scattered.

| Operation | Array / `List<T>` |
| --- | --- |
| read or write `a[i]` | O(1) |
| append at the end (`List.Add`) | O(1) amortized |
| insert or remove in the middle | O(n): the tail shifts |
| insert or remove at the front | O(n) |
| find a value (unsorted) | O(n) |
| find a value (sorted, binary search) | O(log n) |

## `T[]` vs `List<T>`

- `T[]` has a fixed length. Use it when the size is known: buffers, matrices, DP tables.
- `List<T>` wraps an array that grows by doubling (you built one in the previous module). `Capacity` is the size of the array inside, `Count` how much of it is used. If you know roughly how many items will come, `new List<T>(capacity)` avoids the copies.

## Two-dimensional arrays

```csharp
int[,] grid = new int[rows, cols];      // one rectangular block: grid[r, c]
int[][] jagged = new int[rows][];       // an array of arrays: jagged[r][c], rows can differ in length
```

Grid problems (islands, mazes, game boards) often use the "directions" trick:

```csharp
int[] dr = { -1, 1, 0, 0 };
int[] dc = { 0, 0, -1, 1 };
for (int d = 0; d < 4; d++)
{
    int nr = r + dr[d], nc = c + dc[d];
    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;   // off the board
    // visit grid[nr, nc]
}
```

## Strings are immutable arrays of `char`

A `string` in .NET is a read-only array of UTF-16 `char`. Indexing `s[i]` is O(1), but every "change" creates a **new** string:

```csharp
string s = "";
foreach (var w in words) s += w + " ";   // O(n²) characters copied in total

var sb = new StringBuilder();            // a growable char buffer, like List<char>
foreach (var w in words) sb.Append(w).Append(' ');
string result = sb.ToString();           // O(n)
```

Useful tools:

```csharp
char[] chars = s.ToCharArray();   // a mutable copy: swap, sort, reverse in place
Array.Reverse(chars);
var back = new string(chars);

char.IsLetterOrDigit(c); char.ToLowerInvariant(c);
int digit = c - '0';              // '7' → 7
int letter = c - 'a';             // 'c' → 2, an index into int[26]
```

**Counting letters with an array.** When the alphabet is small and known (`a`–`z`), an `int[26]` is faster and simpler than a `Dictionary<char, int>`:

```csharp
static bool IsAnagram(string a, string b)
{
    if (a.Length != b.Length) return false;
    var count = new int[26];
    foreach (var c in a) count[c - 'a']++;
    foreach (var c in b) if (--count[c - 'a'] < 0) return false;
    return true;
}
```

**Unicode caveat.** A `char` is a UTF-16 code unit, not a "letter": emoji and some scripts take two `char`s (a surrogate pair). Reversing `"👍"` char by char breaks it. In interviews it's enough to mention this and assume ASCII unless told otherwise.

## In-place tricks

- **Swap** without a temp in an interview? Don't: `(a[i], a[j]) = (a[j], a[i])` (C# 7 tuples) or a temp variable is clearer.
- **Reverse** a range with two pointers that meet in the middle.
- **Overwrite** instead of delete: keep a `write` index and copy only the elements you keep. That's how you remove items from an array in O(n) and O(1) memory (see the next lecture).
