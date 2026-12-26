A request succeeds with probability p. After a failure you try again, but at most `limit` times in all. How many attempts will you pay for on average? Find it by a formula, and check it by a simulation.

- `attempts(p, limit)` returns the distribution: a dictionary from the number of attempts to its probability. Exactly k attempts mean k − 1 failures and then a success: `(1 − p)ᵏ⁻¹·p`. The last attempt is made after `limit − 1` failures, whether it succeeds or not;
- `expectation(distribution)` and `variance(distribution)` follow the formulas in the comments;
- `simulate(p, limit, n, rng)` plays `n` requests. In `success` there's a row for each request and a column for each attempt. Find in each row the number of attempts made. Hint: `argmax` on `True`/`False` values gives the position of the first `True`.

The **standard error** says how far the simulated mean may be from the exact one. See how it falls when n grows 100 times.

## Expected output

```text
{1: 0.7, 2: 0.21, 3: 0.09}
{1: 1.0, 2: 0.0, 3: 0.0}
total: 1.0
expected: 1.39 std: 0.6465
dice: 3.5 2.9167
100 requests: 1.43 +- 0.0714 | within 3 errors: True
10000 requests: 1.396 +- 0.0065 | within 3 errors: True
1000000 requests: 1.39 +- 0.0006 | within 3 errors: True
```
