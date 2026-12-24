Integers are arrays of bits, and the CPU works on all 32 or 64 of them at once. Bit tricks give O(1) memory solutions, compact sets of flags, and some of the most elegant interview answers.

## The operators

| Operator | Meaning | Example (8 bits) |
| --- | --- | --- |
| `a & b` | AND: 1 where both are 1 | `1100 & 1010 = 1000` |
| `a \| b` | OR: 1 where either is 1 | `1100 \| 1010 = 1110` |
| `a ^ b` | XOR: 1 where they differ | `1100 ^ 1010 = 0110` |
| `~a` | NOT: flip every bit | `~00001111 = 11110000` |
| `a << k` | shift left: × 2ᵏ | `0011 << 2 = 1100` |
| `a >> k` | shift right: ÷ 2ᵏ (keeps the sign for `int`) | `1100 >> 2 = 0011` |

Negative numbers use **two's complement**: `−x = ~x + 1`, so `-1` is all ones, and `int.MinValue` is a 1 followed by 31 zeros. `>>` on an `int` copies the sign bit (arithmetic shift); on a `uint` it shifts in zeros. C# 11 adds `>>>` for an unsigned shift of signed types.

**A C# trap:** only the lowest 5 bits of the shift count are used for `int` (6 for `long`), so `1 << 32` is `1`, not 0. For masks of more than 31 items write `1L << i`.

## The single-bit toolkit

```csharp
bool IsSet(int x, int i)  => (x & (1 << i)) != 0;
int  Set(int x, int i)    => x | (1 << i);
int  Clear(int x, int i)  => x & ~(1 << i);
int  Toggle(int x, int i) => x ^ (1 << i);
int  LowestBit(int x)     => x & -x;          // 0b10110100 → 0b00000100 (the Fenwick tree trick)
int  ClearLowest(int x)   => x & (x - 1);     // 0b10110100 → 0b10110000
```

## Classic tricks

- **Power of two:** `x > 0 && (x & (x − 1)) == 0`: a power of two has exactly one 1 bit.
- **Count the 1 bits:** repeat `x &= x − 1` until 0; the number of steps is the count (Brian Kernighan's trick). .NET Core has `BitOperations.PopCount`.
- **Even or odd:** `(x & 1) == 0`.
- **Swap without a temp:** `a ^= b; b ^= a; a ^= b;` (cute, but a temp or a tuple swap is clearer).
- **Multiply / divide by powers of two:** `x << 3` is `x * 8`; the JIT does this for you anyway, so write `* 8`.

## XOR: the cancellation trick

`x ^ x = 0`, `x ^ 0 = x`, and XOR is commutative and associative. So XOR-ing a list cancels every value that appears an even number of times:

- **The single number:** every value appears twice except one → XOR them all.
- **The missing number** in `0..n`: XOR all indexes 0..n and all values; everything cancels except the missing one. (The sum formula `n(n+1)/2 − sum` works too, but can overflow.)
- **Two single numbers:** XOR everything to get `a ^ b`; any set bit of it separates a from b into two groups; XOR each group.
- **Find the duplicate / the difference between two strings:** XOR all characters of both.

## Bitmasks as sets

For up to 32 (or 64) items, an `int` (`long`) is a set: bit i means "item i is in".

```csharp
int all = (1 << n) - 1;                 // every item
for (int mask = 0; mask < 1 << n; mask++)   // all 2ⁿ subsets
    for (int i = 0; i < n; i++)
        if ((mask & (1 << i)) != 0) { /* item i is in this subset */ }

// iterate over the subsets of a mask
for (int sub = mask; sub > 0; sub = (sub - 1) & mask) { ... }
```

Uses: generating subsets, bitmask DP (travelling salesman), the state of "which keys have I collected" in a BFS, permissions and feature flags.

## Flags in .NET

```csharp
[Flags]
enum Access { None = 0, Read = 1, Write = 2, Delete = 4, Share = 8 }

var a = Access.Read | Access.Write;
bool canWrite = (a & Access.Write) != 0;    // or a.HasFlag(Access.Write)
a &= ~Access.Write;                         // revoke
```

Dataverse `AccessRights`, file attributes and `RegexOptions` are flags enums. Give each value its own power of two.
