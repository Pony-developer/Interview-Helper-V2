The more complex a model, the better it fits the data on which it learned. But we need it for other data.

```python
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import root_mean_squared_error as rmse
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler

rng = np.random.default_rng(1)
x = np.sort(rng.uniform(0, 6, 60)).reshape(-1, 1)
y = np.sin(x).ravel() + rng.normal(0, 0.3, 60)
train, test = np.arange(60) % 3 == 0, np.arange(60) % 3 != 0         # only 20 points to learn from

for degree in (1, 4, 15):
    model = make_pipeline(PolynomialFeatures(degree), StandardScaler(), LinearRegression()).fit(x[train], y[train])
    print(f"degree {degree:2}: training error {rmse(y[train], model.predict(x[train])):.2f}, test error {rmse(y[test], model.predict(x[test])):.2f}")
```

```text
degree  1: training error 0.49, test error 0.46
degree  4: training error 0.30, test error 0.27
degree 15: training error 0.10, test error 7.30
```

- Degree 1 is too simple: the errors are large everywhere. This is **underfitting**.
- Degree 4 is about right: its test error is close to the noise that's in the data (0.3).
- Degree 15 is excellent in training and much worse on the test. It has learned the noise along with the curve: this is **overfitting**.

The sign of overfitting is a **gap** between the training and the test error. By the training error alone you'd choose the worst model.

## A price for large weights

An overfitted model gives itself away by huge weights: to pass through every point it has to swing. **Regularization** adds a penalty for the size of the weights to the error:

```text
Ridge (L2):  Σ error² + α · Σ w²
Lasso (L1):  Σ error² + α · Σ |w|
```

```python
import numpy as np
from sklearn.linear_model import Lasso, LinearRegression, Ridge
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(0)
X = StandardScaler().fit_transform(rng.normal(size=(40, 8)))
y = 5 * X[:, 0] - 3 * X[:, 1] + rng.normal(0, 3, 40)                 # the other six features are useless
for model in (LinearRegression(), Ridge(alpha=20), Lasso(alpha=1)):
    print(f"{type(model).__name__:17}", model.fit(X, y).coef_.round(1) + 0.0)
```

```text
LinearRegression  [ 4.7 -3.2  0.  -0.6 -0.2 -0.4 -0.1  0.2]
Ridge             [ 3.  -2.   0.2 -0.6 -0.2  0.  -0.4  0.3]
Lasso             [ 3.9 -2.2  0.   0.   0.   0.   0.   0. ]
```

**Ridge** makes all the weights smaller. **Lasso** makes the useless ones exactly zero, that is, chooses the features by itself. In exchange both make the useful weights somewhat smaller too: the model is a bit wrong on purpose so as to be steadier. A mix of the two is called `ElasticNet`.

## Scale first

The penalty compares weights with each other, so features must be on one scale. If the area is in square millimetres, its weight is tiny, and the penalty doesn't notice it. That's why `StandardScaler` stands before Ridge and Lasso: it subtracts the mean and divides by the deviation.

## How strong should it be

`alpha` isn't learned from the data: it's a **hyperparameter**, which you set. At 0 it's an ordinary regression, at infinity all the weights are zero and the answer is the mean. The best one lies in between and is found by trying on data that didn't take part in the training:

```python
import numpy as np
from sklearn.datasets import load_diabetes
from sklearn.linear_model import RidgeCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler

X, y = load_diabetes(return_X_y=True)
model = make_pipeline(PolynomialFeatures(2), StandardScaler(), RidgeCV(alphas=[0.1, 1, 10, 100, 1000]))
model.fit(X[:300], y[:300])
print("features:", model[1].n_features_in_, "| chosen alpha:", model[-1].alpha_, "| test R²:", round(model.score(X[300:], y[300:]), 2))
```

```text
features: 66 | chosen alpha: 100.0 | test R²: 0.48
```

## Other ways to simplify

Regularization isn't only a penalty. More data, fewer features, a shallower tree, stopping the training earlier, dropout in neural networks: all of them limit the freedom of a model to learn noise. When a model does well in training and badly on the test, choose among these.

And if it does badly in **both**, regularization will only make things worse. Then what's needed is a more flexible model or better features.
