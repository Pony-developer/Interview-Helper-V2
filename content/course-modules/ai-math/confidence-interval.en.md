A colleague says: "Our accuracy is 85%". Find out how much this number is worth.

- `normal_interval(share, n, z)`: a pair `share − z·SE`, `share + z·SE`, where `SE = √(share·(1 − share)/n)`;
- `needed(share, margin, z)`: how many examples are enough for an interval of `± margin`. Solve the same formula for n and round up with `math.ceil`;
- `bootstrap_interval(values, statistic, rng, repeats, level)`: `repeats` times draw a sample of the same size with replacement, `rng.choice(values, size=len(values))`, and compute `statistic` on it. Return the percentiles that cut off equal tails: for the level 0.95 these are 2.5 and 97.5.

The checks don't depend on the exact order of your random numbers.

Notice the price of precision: from ±3 points to ±1 you need 9 times more questions.

## Expected output

```text
100 questions: 0.78 - 0.92
1000 questions: 0.828 - 0.872
10000 questions: 0.843 - 0.857
questions for +-3 points: 545
questions for +-1 point: 4899
we know nothing about the share: 1068
bootstrap agrees with the formula: True
median: 1.36 | inside: True
true median is caught: True
a lower level is narrower: True
```
