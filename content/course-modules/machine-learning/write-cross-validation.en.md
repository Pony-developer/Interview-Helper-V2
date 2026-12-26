Write cross-validation yourself, including the kind that keeps groups together.

- `folds(n, k, seed)`: a list of `k` arrays with the numbers of rows from 0 to `n − 1`. Each row is in exactly one array. The sizes differ by at most one, the larger arrays come first (`np.array_split` does just that). If `seed` is given, first shuffle the rows with `np.random.default_rng(seed)`; with `None` they go in order;
- `group_folds(groups, k)`: all the rows of a group in one array. Take the groups from the largest to the smallest (equal ones by name) and put each into the array with the fewest rows at the moment (the first of equal ones);
- `cross_validate(model, X, y, parts)`: for each part make a fresh copy with `clone(model)`, train it on all the other parts and compute the accuracy on this one. A list of ordinary numbers rounded to 3 digits.

Why `clone`? So that nothing learned on the previous fold gets into the next one, and the model that was given to you stays untouched.

## Expected output

```text
[[0, 1, 2, 3], [4, 5, 6], [7, 8, 9]]
sizes: [21, 21, 21, 20, 20] | each row once: True
another order: True | the same seed: True
groups: [['anna'], ['maks', 'petro'], ['ivan', 'olha']] rows: [5, 6, 5]
scores: [0.972, 0.972, 0.972, 1.0, 0.914] | mean: 0.966
as in scikit-learn: True
the given model stays untrained: True
```
