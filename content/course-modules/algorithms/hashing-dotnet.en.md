## The .NET hash collections

| Type | What | Notes |
| --- | --- | --- |
| `Dictionary<TKey, TValue>` | key → value | the default map |
| `HashSet<T>` | a set of keys | `UnionWith`, `IntersectWith`, `ExceptWith`, `IsSubsetOf` |
| `ConcurrentDictionary<,>` | thread-safe map | `GetOrAdd`, `AddOrUpdate` |
| `SortedDictionary<,>` / `SortedSet<T>` | **tree**, not hash | O(log n), keys in order, `Min`, `Max`, `GetViewBetween` |
| `SortedList<,>` | two sorted arrays | O(log n) lookup, O(n) insert; compact |
| `Lookup<TKey, T>` (`ToLookup`) | key → many values | read-only, from LINQ |

## Using `Dictionary` well

```csharp
// one lookup instead of two (ContainsKey + indexer)
int count;
if (counts.TryGetValue(word, out count)) counts[word] = count + 1;
else counts[word] = 1;

// shorter: TryGetValue leaves 0 in count when the key is missing
counts.TryGetValue(word, out count);
counts[word] = count + 1;

// the indexer throws KeyNotFoundException on a missing key; Add throws on a duplicate key
dict[key] = value;     // insert or overwrite: never throws
dict.Add(key, value);  // throws ArgumentException if key exists

// group values under a key
List<string> list;
if (!groups.TryGetValue(key, out list)) groups[key] = list = new List<string>();
list.Add(item);
```

**Iteration order.** A `Dictionary` that only ever had items added enumerates them in insertion order, but that is an implementation detail, not a promise: after a removal, a new item takes the freed slot. If you need insertion order, use `OrderedDictionary<TKey, TValue>` (.NET 9+) or keep a separate `List`; if you need the keys sorted, use a sorted collection.

**Modifying while iterating.** Adding a key inside a `foreach` over the dictionary throws `InvalidOperationException`. Removing depends on the platform:

- since .NET Core 3.0, `Remove` and `Clear` on a `Dictionary` or `HashSet` don't break the loop: `foreach (var kv in dict) if (IsOld(kv.Value)) dict.Remove(kv.Key);` works;
- on .NET Framework (Dataverse plug-ins run on it) and Mono the same line throws;
- `List`, `SortedSet` and `SortedDictionary` throw everywhere.

A form that works everywhere: iterate over a copy of the keys, `foreach (var k in dict.Keys.ToList())`. For a `List` or a `HashSet` there is `RemoveAll` / `RemoveWhere`.

## The `Equals` / `GetHashCode` contract

A dictionary finds the bucket with `GetHashCode` and then confirms the key with `Equals`. So:

1. **Equal objects must have equal hash codes.** If you override `Equals`, override `GetHashCode` too, using the same fields.
2. Unequal objects *may* share a hash code. That's just a collision: correct, but slower.
3. The hash code **must not change** while the object is a key. Use immutable fields.

```csharp
class Point
{
    public readonly int X, Y;
    public Point(int x, int y) { X = x; Y = y; }

    public override bool Equals(object obj)
    {
        var p = obj as Point;
        return p != null && p.X == X && p.Y == Y;
    }

    public override int GetHashCode()
    {
        unchecked { return X * 397 ^ Y; }   // or HashCode.Combine(X, Y) on .NET Core
    }
}
```

Without the overrides, two `new Point(1, 2)` objects are **different keys**: the default compares references. A `struct`, a C# 9 `record` or a tuple `(int, int)` gets value equality for free, so `new HashSet<(int, int)>()` is the quickest way to store visited grid cells. One catch: a plain `struct` without its own `Equals` and `GetHashCode` uses the default ones, which box the value and may fall back to reflection. For a hot key, write a `record struct` (C# 10) or implement `IEquatable<T>`.

## Custom comparers

Instead of changing the key class, pass an `IEqualityComparer<T>`:

```csharp
var users = new Dictionary<string, User>(StringComparer.OrdinalIgnoreCase);
users["Anna"] = anna;
Console.WriteLine(users.ContainsKey("ANNA"));   // True
```

Use `StringComparer.Ordinal` (compares character codes, fastest) or `OrdinalIgnoreCase` for identifiers, keys and file names. Culture-aware comparers are for text shown to people.

## Hash sets in algorithms

```csharp
var seen = new HashSet<int>();
foreach (var x in a)
    if (!seen.Add(x)) Console.WriteLine("duplicate: " + x);   // Add returns false if already there

var common = new HashSet<int>(a);
common.IntersectWith(b);            // O(n + m)
```

`HashSet.Add` returning `bool` is a neat way to check and insert in one lookup.
