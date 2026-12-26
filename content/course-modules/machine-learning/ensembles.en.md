One tree is unstable. Many trees together are among the best models for tables. There are two ways to join them.

## A random forest: ask many and average

If a hundred people guess the weight of a bull, the mean of the guesses is better than almost every single one, provided they're mistaken **independently**. To make the trees different, each one gets:

- its own random sample of rows with repetitions (a **bootstrap**);
- at every question, only a random part of the features.

```python
from sklearn.datasets import load_digits
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier

X, y = load_digits(return_X_y=True)
print("one tree: ", cross_val_score(DecisionTreeClassifier(random_state=0), X, y).mean().round(3))
for n in (5, 30, 150):
    forest = RandomForestClassifier(n, random_state=0)
    print(f"{n:3} trees:", cross_val_score(forest, X, y).mean().round(3))
```

```text
one tree:  0.786
  5 trees: 0.869
 30 trees: 0.929
150 trees: 0.939
```

More trees don't lead to overfitting, only to slower work, and at some point there's no more gain. A forest is good "out of the box": there's hardly anything to tune. Each tree hasn't seen about a third of the rows, so the forest can check itself on them: `oob_score=True`.

## Boosting: correct the mistakes

In **gradient boosting** the trees come one after another. The first gives a rough answer, the second learns the **mistakes** of the first, the third what's left after both. Each step is small:

```text
answer = mean + 0.1 · tree₁ + 0.1 · tree₂ + 0.1 · tree₃ + …
```

The trees are shallow, and there are hundreds of them. 0.1 is the **learning rate**: the smaller it is, the more trees are needed and the smoother the result. It's the same gradient descent, only with a new tree as each step.

```python
import numpy as np
from sklearn.ensemble import HistGradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error

rng = np.random.default_rng(0)
X = rng.uniform(0, 1, (3000, 6))
y = 10 * np.sin(np.pi * X[:, 0] * X[:, 1]) + 20 * (X[:, 2] - 0.5) ** 2 + 10 * X[:, 3] + rng.normal(0, 1, 3000)
X[rng.random(X.shape) < 0.05] = np.nan                                  # boosting isn't afraid of gaps
filled = np.where(np.isnan(X), 0.5, X)

print("linear  ", round(mean_absolute_error(y[2000:], LinearRegression().fit(filled[:2000], y[:2000]).predict(filled[2000:])), 2))
print("forest  ", round(mean_absolute_error(y[2000:], RandomForestRegressor(100, random_state=0).fit(filled[:2000], y[:2000]).predict(filled[2000:])), 2))
print("boosting", round(mean_absolute_error(y[2000:], HistGradientBoostingRegressor(random_state=0).fit(X[:2000], y[:2000]).predict(X[2000:])), 2))
```

```text
linear   2.14
forest   1.4
boosting 1.24
```

## When to stop

Unlike a forest, boosting overfits if there are too many trees: when the regularity is over, it begins to correct the noise. So a part of the data is kept aside and training stops when the error there no longer falls. This is **early stopping**:

```python
from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import train_test_split

X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, stratify=y, random_state=0)
model = HistGradientBoostingClassifier(max_iter=1000, learning_rate=0.05, early_stopping=True, n_iter_no_change=20, random_state=0)
model.fit(X_train, y_train)
print("allowed 1000 trees, stopped by itself:", model.n_iter_ < 300, "| accuracy above 0.9:", model.score(X_test, y_test) > 0.9)
```

```text
allowed 1000 trees, stopped by itself: True | accuracy above 0.9: True
```

The main settings: `learning_rate` with the number of trees, `max_leaf_nodes` or the depth, `min_samples_leaf`. Set the rate at 0.05–0.1 and leave the number of trees to early stopping.

## Libraries

**XGBoost**, **LightGBM** and **CatBoost** are the famous versions of gradient boosting. `HistGradientBoosting…` in scikit-learn works on the same idea as LightGBM and is enough to begin with. CatBoost is especially convenient with many categories.

## What to choose

| Data | Try first |
| --- | --- |
| little data, or an explanation is needed | linear or logistic regression |
| a table with tens of thousands of rows | gradient boosting |
| no time to tune | a random forest |
| texts, images, sound | a pretrained neural network |

On ordinary tables boosting still rivals neural networks, and trains in seconds without a graphics card. But always start with a linear model: if boosting is better by 0.2%, the simple one is probably worth keeping.
