A recursive function solves a problem by solving **smaller versions of the same problem**. It's the natural tool for anything that is defined in terms of itself: trees, nested folders, expressions, permutations, "split in half".

## The two parts

```csharp
static int Factorial(int n)
{
    if (n <= 1) return 1;            // base case: small enough to answer directly
    return n * Factorial(n - 1);     // recursive case: a smaller problem + a little work
}
```

1. **Base case.** The smallest input, answered without recursion. Forget it, or never reach it, and the recursion runs until the stack overflows.
2. **Recursive case.** Reduce the problem towards the base case, call yourself, combine the result.

## The leap of faith

Don't trace every call in your head. Instead:

1. Decide exactly **what the function returns** for any input ("`Sum(list)` returns the sum of the list").
2. **Assume** it already works for smaller inputs.
3. Use that to solve the current input, and handle the base case.

```csharp
// Reverse a string: the reversal of "abcd" is the reversal of "bcd" followed by 'a'
static string Reverse(string s) => s.Length <= 1 ? s : Reverse(s.Substring(1)) + s[0];
```

If steps 1–3 are right, the whole thing is right; that's just induction.

## Common shapes

| Shape | Example | Calls per level |
| --- | --- | --- |
| **linear** | factorial, list length, sum of digits | one, n levels → O(n) |
| **halving** | binary search, fast power | one, log n levels → O(log n) |
| **binary split** | merge sort, tree traversal | two, total work O(n log n) or O(n) |
| **branching** | Fibonacci, subsets, permutations | many → exponential |

## Fast exponentiation

`xⁿ` with n multiplications is slow for big n. But `x¹⁰ = (x⁵)²` and `x⁵ = x · (x²)²`:

```csharp
static long Power(long x, int n)
{
    if (n == 0) return 1;
    long half = Power(x, n / 2);
    return n % 2 == 0 ? half * half : half * half * x;
}
```

Every call halves `n`: **O(log n)** multiplications. Calling `Power(x, n / 2)` twice instead of storing `half` would bring it back to O(n), a classic mistake. With a modulus, the same idea computes `xⁿ mod m` for huge n (used in cryptography and hashing).

## Recursion on structures

Anything nested is naturally recursive. The function handles one level and delegates the inner levels to itself:

```csharp
// The total size of a folder: its files plus the total size of every subfolder
static long Size(DirectoryInfo dir) =>
    dir.GetFiles().Sum(f => f.Length) + dir.GetDirectories().Sum(Size);
```

The same pattern parses JSON, evaluates an expression tree, renders a menu with submenus, or walks a Dataverse hierarchy of accounts and their parent accounts.

## The Towers of Hanoi

Move n disks from peg A to peg C, one at a time, never putting a bigger disk on a smaller one. The recursive insight: to move n disks, move the top n − 1 out of the way (to B), move the largest disk to C, then move the n − 1 disks from B onto it.

```csharp
static void Hanoi(int n, char from, char to, char via)
{
    if (n == 0) return;
    Hanoi(n - 1, from, via, to);
    Console.WriteLine($"disk {n}: {from} -> {to}");
    Hanoi(n - 1, via, to, from);
}
```

`T(n) = 2T(n − 1) + 1` gives **2ⁿ − 1** moves. Trying to write this with loops is painful; with the leap of faith it's six lines.
