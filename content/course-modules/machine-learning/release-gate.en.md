Write the check that a new model passes before a release, and a measure of drift for the data after it.

- `changes(y, old, new)`: how many answers only the new model has right (fixed) and how many only the old one (broken);
- `interval(y, old, new, times, seed)`: the 95% bootstrap interval for the difference of accuracies "new minus old". Each time draw `len(y)` row numbers with repetitions, `rng.integers(0, n, n)`, **the same rows for both models**, and compute the difference. Return the quantiles 0.025 and 0.975 as ordinary numbers;
- `gate(y, old, new, groups)`: a list of reasons not to release:
  - `"no proof that it's better"` if the lower end of `interval(…, times=1000, seed=0)` isn't above 0;
  - `"worse for NAME"` for each group, in alphabetical order, where the accuracy fell by more than 0.03;
- `drift(usual, now, parts)`: the PSI. Divide the axis into `parts` intervals by the quantiles of `usual`; the first and the last are open, so that new extreme values also get somewhere. With the shares `a` (usual) and `b` (now) it's `Σ (b − a) · ln(b / a)`. Replace shares below 0.0001 by 0.0001, so as not to divide by zero.

The third model in the checks is better overall and worse for one language: a single number wouldn't have shown it.

## Expected output

```text
fixed and broken: (2, 1)
better: the interval is above zero: True
almost the same: zero is inside: True
a small gain is proven on 2000 rows: True | on 150 rows: False
better []
same ["no proof that it's better"]
only_english ['worse for uk']
drift, the same data: True
drift, shifted data: True
values outside the old range are counted: True
```
