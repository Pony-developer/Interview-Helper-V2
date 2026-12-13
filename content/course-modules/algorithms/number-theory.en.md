Three number-theory workhorses.

1. `Gcd(a, b)`: Euclid's algorithm in a loop: replace `(a, b)` by `(b, a % b)` until `b` is 0; then `a` is the answer. `Lcm` is ready and divides before multiplying to avoid overflow. The program computes the smallest number divisible by 1…20.
2. `CountPrimes(n)`: the number of primes `≤ n` with the **sieve of Eratosthenes**: a `bool[]` of crossed-out numbers; every number from 2 that isn't crossed out is prime: count it and cross out its multiples starting from its square. Use `long` for `i * i` so it can't overflow. The starter's trial division is too slow for ten million.
3. `PowMod(b, e, m)`: `bᵉ mod m` by repeated squaring: reduce `b` modulo `m`; while `e > 0`, if the lowest bit of `e` is 1 multiply the result by `b`, then square `b` and shift `e` right. Reduce modulo `m` after every multiplication: two numbers below `10⁹ + 7` multiply to less than `long.MaxValue`.

## Expected output

```text
6 1 9 12 42
232792560
4 0 1 25 664579
24 136318165 1 652541198
1
```
