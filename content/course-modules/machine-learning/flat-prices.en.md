Predict the prices of flats and take the predictions apart.

- `metrics(y, predicted)`: a dictionary with `mae`, `rmse` and `r2`, ordinary numbers rounded to 2 digits. Compute them yourself, without `sklearn.metrics`. Lists may be given too;
- `fit(train, columns)`: a trained `LinearRegression` that predicts `price` from the columns;
- `explain(model, row)`: how a prediction is put together. A dictionary with `"base"` (the intercept) and then, for each feature, its weight multiplied by its value. Round to 1 digit;
- `worst(test, predicted, n)`: the `n` rows with the largest mistakes in absolute value, the largest first, with the new column `error` = price − predicted.

In the output watch how the error falls with each new feature, and how far the mean lags behind. The base with the year is about −420: it's the price of a flat of 0 m² built in the year 0. Such a number means nothing by itself, only the sum does.

## Expected output

```text
{'mae': 2.67, 'rmse': 3.65, 'r2': 0.8}
the mean as an answer: {'mae': 36.47, 'rmse': 41.25, 'r2': -0.07}
['area'] {'mae': 9.5, 'rmse': 11.72, 'r2': 0.91}
['area', 'km'] {'mae': 5.96, 'rmse': 7.66, 'r2': 0.96}
['area', 'km', 'year'] {'mae': 5.12, 'rmse': 6.32, 'r2': 0.97}
{'base': -420.4, 'area': 118.2, 'km': -16.5, 'year': 441.4}
the parts give the prediction: True
largest errors: (2, 5) True
```
