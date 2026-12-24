A handful of maths facts come up again and again in interviews and in real code.

## Overflow

`int` holds about ±2.1 billion, `long` about ±9.2·10¹⁸. C# arithmetic is **unchecked by default**: `int.MaxValue + 1` silently becomes `int.MinValue`.

- Use `long` for sums, products and anything counted over large inputs.
- `checked { ... }` or `checked(a * b)` throws `OverflowException` instead of wrapping.
- Before multiplying, compare: `if (a > long.MaxValue / b) …`.
- `Math.Abs(int.MinValue)` throws: its positive value doesn't fit.
- Binary search midpoint: `lo + (hi − lo) / 2`.

## Division and remainders

- Integer division truncates **toward zero**: `-7 / 2 == -3`.
- The remainder takes the sign of the dividend: `-7 % 3 == -1`. For a non-negative remainder use `((a % m) + m) % m`, important for circular buffers and hashing.
- Ceiling division for positive numbers: `(a + b − 1) / b`.

## GCD and LCM

Euclid: `gcd(a, b) = gcd(b, a % b)`, ending at `gcd(a, 0) = a`. O(log min(a, b)).

```csharp
static long Gcd(long a, long b) { while (b != 0) { long t = a % b; a = b; b = t; } return a; }
static long Lcm(long a, long b) => a / Gcd(a, b) * b;    // divide first to avoid overflow
```

Uses: simplifying fractions, the slope of a line as a hashable pair `(dy/g, dx/g)` (fix the sign too, for example always `dx > 0`, or `(1, 2)` and `(−1, −2)` become different keys), scheduling things that repeat every a and b days (they coincide every lcm(a, b)).

## Primes

- **Is n prime?** Try divisors up to √n: O(√n).
- **All primes up to n:** the sieve of Eratosthenes. For each prime p, cross out its multiples starting from p² (smaller ones were crossed out by smaller primes). O(n log log n), practically linear.

```csharp
var composite = new bool[n + 1];
for (long p = 2; p * p <= n; p++)
    if (!composite[p])
        for (long m = p * p; m <= n; m += p) composite[m] = true;
```

- **Factorise n:** divide by 2, 3, 5, … up to √n; whatever remains above 1 is prime.

## Modular arithmetic

When answers are astronomically large, problems ask for them modulo a prime, usually **1 000 000 007**:

- `(a + b) % m`, `(a · b) % m`: reduce after every operation; two remainders below 10⁹ multiply to below 10¹⁸, which fits in a `long`.
- **Fast exponentiation:** `bᵉ mod m` in O(log e) by squaring: process the bits of e, multiplying the result by b when the bit is 1, squaring b each step.
- **Division** is multiplication by the inverse: for a prime m, `a⁻¹ = a^(m−2) mod m` (Fermat's little theorem).
- `System.Numerics.BigInteger` when you really need exact huge numbers (slow, but simple), and `BigInteger.ModPow`.

## Combinatorics in one table

| Count | Formula |
| --- | --- |
| ordered selections of k from n | n! / (n − k)! |
| subsets of size k ("n choose k") | n! / (k! (n − k)!) = C(n−1, k−1) + C(n−1, k) (Pascal's triangle) |
| all subsets | 2ⁿ |
| lattice paths in an r × c grid (right/down) | C(r + c − 2, r − 1) |
| valid parentheses / binary trees with n nodes | Catalan: C(2n, n) / (n + 1) |

## Floating point

`0.1 + 0.2 != 0.3` in binary floating point. Compare with a tolerance (`Math.Abs(a − b) < 1e-9`), and use `decimal` for money. In algorithm problems prefer integers: compare fractions by cross-multiplying (`a/b < c/d` ⇔ `a·d < c·b` for positive denominators), and store slopes as reduced integer pairs.
