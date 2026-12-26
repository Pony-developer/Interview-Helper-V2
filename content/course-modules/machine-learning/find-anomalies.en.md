A server sends its measurements. Find the strange ones: first in a single column, then those where each number is ordinary and the combination isn't.

- `robust_scores(values)`: `0.6745 · (value − median) / MAD`, rounded to 1 digit, where MAD is the median of `|value − median|`. If MAD is 0, return zeros. Compare with the usual z-score in the output: the anomaly of 900 has stretched the deviation so much that it hides itself;
- `Reconstruction(components)`:
  - `fit(X)`: remember the mean and `np.std` of each column, standardize the data and take the first `components` rows of `Vᵀ` from `np.linalg.svd` (`full_matrices=False`) as `directions`;
  - `errors(X)`: standardize with the remembered numbers, compress (`Z @ directions.T`), restore (`@ directions`) and return the length of the difference for each row;
  - `limit(X, share)`: the quantile of the errors on `X`;
- `precision_at(y, scores, n)`: which share of the `n` rows with the largest scores are real anomalies (`y = 1`), 2 digits.

## Expected output

```text
[-0.7, 1.0, 0.2, -1.0, -0.3, 130.9, 0.7, -20.1, 0.0]
usual z-score of 900: 2.8
[0.0, 0.0, 0.0, 0.0, 0.0]
by single columns nothing is seen: True
the largest errors: [400, 401, 402]
alarms on usual data: 4 of 400 | strange ones caught: 3
precision of the first 3 and 6: 1.0 0.5
```
