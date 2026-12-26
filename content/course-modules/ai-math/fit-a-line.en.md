Predict the price of a flat with linear regression, without a machine learning library.

- `fit(X, y, ridge=0.0)`: solve the normal equations `(AᵀA + ridge·I)·w = Aᵀy`, where `A = with_ones(X)`. Use `np.linalg.solve`. (In real libraries the bias isn't penalized; here, for simplicity, `ridge` is added to the whole diagonal.)
- `predict(X, w)`: the predictions for the rows of `X`.

Two things in the output are worth a thought. With two features, `rooms` gets a **negative** weight: the area already says almost everything, so a weight alone doesn't tell how important a feature is. And look at the last lines. The second feature is exactly twice the first, so the columns are dependent, and without `ridge` there's no single answer. With it the weight is split between them.

## Expected output

```text
bias and slope: [2.633 1.947]
predictions: [ 61.   90.2 100.  138.9 177.8]
error is perpendicular: True
two features: [ -1.9    2.54 -12.2 ]
same as lstsq: True
rank: 2 of 3
with ridge: [0.983 0.394 0.789]
```
