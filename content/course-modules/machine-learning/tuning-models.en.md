A model finds its weights by itself. But the depth of a tree, the strength of regularization and the learning rate are set by you, before the training. These are **hyperparameters**, and they're found by trying.

## One at a time

Look how the quality depends on one parameter:

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import validation_curve
from sklearn.tree import DecisionTreeClassifier

X, y = load_digits(return_X_y=True)
depths = [2, 5, 10, 20]
train, check = validation_curve(DecisionTreeClassifier(random_state=0), X, y, param_name="max_depth", param_range=depths, cv=5)
for depth, a, b in zip(depths, train.mean(axis=1), check.mean(axis=1)):
    print(f"depth {depth:2}: training {a:.2f}, check {b:.2f}")
```

```text
depth  2: training 0.32, check 0.31
depth  5: training 0.72, check 0.63
depth 10: training 0.99, check 0.79
depth 20: training 1.00, check 0.79
```

First both grow, then the training one goes on, and the check stops. The place where it stops is what we need. If the best value is at the **edge** of the range, widen the range.

## A grid

`GridSearchCV` tries all the combinations, each with cross-validation:

```python
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0, stratify=y)
search = GridSearchCV(
    make_pipeline(StandardScaler(), SVC()),
    {"svc__C": [0.1, 1, 10, 100], "svc__gamma": [0.001, 0.01, 0.1]},
    cv=5,
).fit(X_train, y_train)
print("trainings:", len(search.cv_results_["params"]) * 5, "| best:", search.best_params_)
print("on cross-validation:", round(search.best_score_, 3), "| on the test:", round(search.score(X_test, y_test), 3))
```

```text
trainings: 60 | best: {'svc__C': 100, 'svc__gamma': 0.001}
on cross-validation: 0.988 | on the test: 0.958
```

Two things to notice. Both best values are at the edge of the grid, so the next step is to widen it. And the test gave less than cross-validation: more on that below.

The name of a parameter inside a pipeline is `step__parameter`, with two underscores. After the search the object is itself the model, trained again on all the training data with the best settings.

## Random search

With a grid the number of trials multiplies: 5 parameters with 5 values are 3125 combinations. **Random search** takes as many as you can afford:

```python
from scipy.stats import loguniform, randint
from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import RandomizedSearchCV

X, y = load_breast_cancer(return_X_y=True)
search = RandomizedSearchCV(
    HistGradientBoostingClassifier(max_iter=30, random_state=0),
    {"learning_rate": loguniform(0.01, 0.5), "max_leaf_nodes": randint(4, 32), "min_samples_leaf": randint(5, 50)},
    n_iter=8, cv=3, random_state=0,
).fit(X, y)
print("trials:", len(search.cv_results_["params"]), "| above 0.93:", search.best_score_ > 0.93)
print({name: type(value).__name__ for name, value in search.best_params_.items()})
```

```text
trials: 8 | above 0.93: True
{'learning_rate': 'float64', 'max_leaf_nodes': 'int', 'min_samples_leaf': 'int'}
```

Usually only one or two of the parameters matter. A 5 × 5 grid tries 5 values of the important one, and 25 random trials try 25.

Strengths and rates are taken on a **logarithmic scale** (`loguniform`): between 0.01 and 0.1 the difference is as important as between 1 and 10.

Cleverer methods, such as the library **Optuna**, choose the next trial looking at the previous ones and stop hopeless ones early. That makes sense when a training takes minutes.

## The winner was lucky

You've tried 200 settings and taken the best. Its score is too high: among 200 measurements with noise the largest one is the one with luck on its side. So:

- the final number is taken only from the **test**, which didn't take part in the search;
- differences smaller than the spread between the folds mean nothing;
- of nearly equal ones take the **simplest**: the rule of "one standard error" says to choose the simplest model whose score is within one error of the best.

## Where to spend the time

Tuning gives a per cent or two. A new feature, a corrected label or removed copies often give more. A sensible order: a good check, the data, features, a different type of model, and only then fine tuning. Start with a wide and rough search on a part of the data, then narrow it.
