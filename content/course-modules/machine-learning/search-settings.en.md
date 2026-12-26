Write what `GridSearchCV` does, and add the rule that it doesn't have: choose the simplest of the equally good.

- `grid(options)`: all the combinations of the values, a list of dictionaries. The last name changes the fastest (`itertools.product` goes just so);
- `sample_log(rng, low, high)`: a random number whose **logarithm** is distributed uniformly. The checks make sure that 0.001–0.01 comes up as often as 100–1000;
- `search(model, variants, X, y)`: for each dictionary of settings make a copy of the model (`clone`), apply the settings (`set_params`) and compute `cross_val_score` with `cv=5`. Return a list of dictionaries with `settings`, `mean` and `error`, the standard error of the mean: `std(ddof=1) / √5`;
- `best(table)`: the row with the largest mean, the first of equal ones;
- `simplest(table)`: the variants go from simple to complex. Return the first whose mean isn't lower than `best mean − error of the best`.

For logistic regression a smaller `C` means stronger regularization, that is, a simpler model.

## Expected output

```text
[{'depth': 2, 'rate': 0.1}, {'depth': 2, 'rate': 0.3}, {'depth': 4, 'rate': 0.1}, {'depth': 4, 'rate': 0.3}]
within the limits: True
each order of magnitude gets its share: True
{'logisticregression__C': 0.001} 0.883 ± 0.026
{'logisticregression__C': 0.01} 0.913 ± 0.016
{'logisticregression__C': 0.1} 0.923 ± 0.011
{'logisticregression__C': 1} 0.923 ± 0.010
{'logisticregression__C': 10} 0.917 ± 0.005
as in scikit-learn: True True
the simplest of the equally good: {'logisticregression__C': 0.01}
the model wasn't changed: 1.0
```
