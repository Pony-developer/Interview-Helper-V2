Write ridge regression and compare it with the one from scikit-learn.

The class `MyRidge`:

- `fit(X, y)` remembers the mean and the standard deviation of each training column (`np.std` without corrections), the mean of `y` as `base`, and `weights`. Standardize the features, `Z = (X − mean) / scale`, and solve the system `(ZᵀZ + αI) · w = Zᵀ(y − base)`. Return `self`;
- `predict(X)` standardizes with the **remembered** numbers, multiplies by the weights and adds `base`.

The function `errors(X_train, y_train, X_test, y_test, alphas)` returns a dictionary from each `alpha` to the RMSE on the test, rounded to 2 digits.

There are 20 features, only 3 of them useful, and 30 examples, so an ordinary regression (`alpha=0`) has every chance to overfit. The checks show how the length of the weights falls with `alpha` and where the error is the smallest.

## Expected output

```text
alpha    0.1: length of the weights 4.17, same as scikit-learn: True
alpha     10: length of the weights 2.72, same as scikit-learn: True
alpha   1000: length of the weights 0.13, same as scikit-learn: True
with a huge alpha the answer is the mean: True
{0: 2.68, 1: 2.44, 10: 2.33, 100: 3.05, 1000: 3.5}
best: 10
another scale of a column changes nothing: True
```
