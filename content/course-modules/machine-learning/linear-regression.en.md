You met **linear regression** in the course on mathematics: the prediction is a sum of the features multiplied by weights, and the weights are chosen so that the sum of squared errors is the smallest. Now look at it as a working tool.

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(0)
n = 400
flats = pd.DataFrame({"area": rng.uniform(30, 120, n), "km": rng.uniform(0, 15, n)})
flats["price"] = 20 + 1.2 * flats["area"] - 3 * flats["km"] + rng.normal(0, 8, n)      # thousand dollars

X_train, X_test, y_train, y_test = train_test_split(flats[["area", "km"]], flats["price"], random_state=0)
model = LinearRegression().fit(X_train, y_train)
print("weights:", dict(zip(X_train.columns, model.coef_.round(2).tolist())), "base:", round(model.intercept_, 1))
print("a flat of 60 m², 4 km from the centre:", model.predict(pd.DataFrame({"area": [60], "km": [4]})).round(1))
```

```text
weights: {'area': 1.19, 'km': -3.14} base: 21.3
a flat of 60 m², 4 km from the centre: [80.2]
```

The model has nearly restored the numbers from which the data was made: 20, 1.2 and −3. In real data nobody will tell you the true ones.

## Reading the weights

"With the same distance, each extra square metre adds about 1200 dollars." The words **with the same distance** matter: a weight shows the influence of a feature while all the others stay fixed. So:

- if two features are nearly the same (the area in metres and in feet), the weights divide between them at random, and it's senseless to read each one;
- weights in different units can't be compared: 1.2 for a metre and −3 for a kilometre don't mean that the distance matters more;
- a weight is not a cause. If you move the city centre, prices may not obey the formula.

## How wrong is it

```python
import numpy as np
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error

y = np.array([100, 120, 80, 200])
usual = np.array([110, 110, 90, 190])
one_miss = np.array([100, 120, 80, 160])
for name, p in (("always by 10", usual), ("once by 40", one_miss)):
    print(f"{name:13} MAE {mean_absolute_error(y, p):.0f}  RMSE {root_mean_squared_error(y, p):.0f}  R² {r2_score(y, p):.2f}")
```

```text
always by 10  MAE 10  RMSE 10  R² 0.95
once by 40    MAE 10  RMSE 20  R² 0.81
```

- **MAE**, the mean absolute error, is in the units of the target: "we're wrong by 10 thousand on average". Tell this one to people.
- **RMSE** punishes large mistakes more. Two models with the same MAE differ in it.
- **R²** is the share of the variance that's explained. 1 is perfect, 0 is as good as always answering with the mean, and below zero is worse than the mean.
- **MAPE**, the error in per cent, is convenient, but breaks when the true values are near zero.

Always put the error of a baseline next to it: "MAE 10" says nothing until it's known that the answer "the mean price" gives 28.

## Look at the errors

Errors (**residuals**) of a good model look like noise. If they have a pattern, the model has missed something:

```python
import numpy as np
from sklearn.linear_model import LinearRegression

rng = np.random.default_rng(3)
x = rng.uniform(0, 10, 300)
y = x**2 + rng.normal(0, 2, 300)                       # the relation is curved
line = LinearRegression().fit(x.reshape(-1, 1), y)
error = y - line.predict(x.reshape(-1, 1))
for low, high in ((0, 2), (2, 8), (8, 10)):
    print(f"x from {low} to {high}: mean error {error[(x >= low) & (x < high)].mean():+.1f}")

curve = LinearRegression().fit(np.c_[x, x**2], y)
print("R²:", round(line.score(x.reshape(-1, 1), y), 3), "->", round(curve.score(np.c_[x, x**2], y), 3))
```

```text
x from 0 to 2: mean error +7.9
x from 2 to 8: mean error -4.4
x from 8 to 10: mean error +7.8
R²: 0.937 -> 0.995
```

At the ends the line is too low, in the middle too high: a sign of a curve. The feature `x²` corrects it. The model stays linear in its **weights**, and the features may be anything: squares, logarithms, products.

If the target has a long tail, as prices and salaries do, people often train on the logarithm: `np.log1p(y)`, and turn the answer back with `np.expm1`. Then mistakes are counted in relative terms.

## Why such a simple model

Linear regression learns in milliseconds, is easy to explain and hard to break. It's a perfect first model and a measure for complex ones. Its limits: it doesn't see curves and combinations of features until you add them, it's sensitive to outliers, and it continues the line confidently where there was no data.
