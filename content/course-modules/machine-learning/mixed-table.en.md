Build a pipeline that takes a raw table with gaps and categories and gives a trained model that isn't afraid of new values.

- `build(numbers, categories)`: an untrained pipeline of two steps, a `ColumnTransformer` and `LogisticRegression()`. For the numeric columns: gaps are replaced with the median, then standardization. For the categorical ones: gaps are replaced with `"unknown"`, then one-hot encoding, where a value that wasn't in training gives zeros. `SimpleImputer` has the strategy `"constant"` for this;
- `feature_names(model)`: a list of names after the preparation, first the numbers, then the categories, without prefixes: `age`, `city_Kyiv`. `ColumnTransformer` has the parameter `verbose_feature_names_out`;
- `strongest(model, n)`: the names of the `n` features with the largest weights in absolute value.

Weights can be compared here, because the numbers are on one scale.

## Expected output

```text
features: ['age', 'income', 'city_Kyiv', 'city_Lviv', 'city_Odesa', 'city_unknown', 'plan_free', 'plan_pro']
scaled: True | size: (450, 8)
better than always one answer: True
an unknown city and gaps: (2, 2)
strongest: ['age', 'city_Lviv']
the order of columns doesn't matter: True
```
