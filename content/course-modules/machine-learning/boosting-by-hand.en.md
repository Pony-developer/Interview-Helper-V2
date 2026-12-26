Write gradient boosting for regression and get the same numbers as scikit-learn.

- `rmse(y, predicted)`: an ordinary number;
- `Boosting.fit(X, y)`: `base` is the mean of `y`, and the first answer for all the rows is `base`. Then repeat `n_trees` times: train `DecisionTreeRegressor(max_depth=depth, random_state=0)` on the errors that are left, `y − answer`, and add `rate ·` its prediction to the answer. Keep the trees in the list `trees`. Return `self`;
- `staged_predict(X)`: a generator of predictions after 1, 2, 3, … trees;
- `predict(X)`: the prediction of all the trees;
- `best_number(errors, patience)`: early stopping. `errors[i]` is the validation error after `i + 1` trees. Go in order, remember the best one, and stop as soon as `patience` trees in a row have brought no improvement. Return how many trees to keep. In the example the error 1.0 at the very end will never be reached.

The check with a step of 1.0 and deep trees shows how boosting learns the noise: it's perfect in training and worse on the test.

## Expected output

```text
trees: 100 | base is the mean: True
test error after 0, 10, 100 trees: [2.75, 1.32, 0.42]
the last step is the prediction: True
as in scikit-learn: True
a step of 1.0 has learned the noise: True True
early stopping: 5 3
```
