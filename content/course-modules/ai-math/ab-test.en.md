Write two tests that compare models A and B, and see how much pairing gives.

- `permutation_test(a, b, rng, repeats)`: join the values, mix them with `rng.permutation`, split them into groups of the original sizes, and remember the difference of the means. The p-value is the share of differences whose absolute value is **at least** the observed one;
- `paired_test(a, b, rng, repeats)`: here `a[i]` and `b[i]` are the answers to one question. If the models are equal, `b[i] − a[i]` could just as well have the opposite sign. So flip the signs at random, `rng.choice([-1, 1], size=...)`, and compare the means of the differences in the same way;
- `bonferroni(p_values, alpha)`: a list of `True`/`False`.

In both tests count the observed difference as one of the simulated ones: `(count + 1) / (repeats + 1)`. Then p is never exactly 0. Compare with a tolerance of `1e-12`, because of rounding.

The difference between the models is the same 3.5 points in both tests, and the conclusions are opposite.

## Expected output

```text
A: 0.8 B: 0.835
unpaired is about 0.23: True | significant: False
paired is about 0.017: True | significant: True
the same model: 1.0
a huge difference: True
each alone: [True, True, True, True, False]
bonferroni: [True, False, False, False, False]
```
