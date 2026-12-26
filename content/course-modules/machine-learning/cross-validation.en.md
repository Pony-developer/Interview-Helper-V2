A score of a model is a measurement, and it has an error too. Watch what one and the same model gets when only the random split changes:

```python
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_breast_cancer(return_X_y=True)
X, y = X[:200], y[:200]
model = make_pipeline(StandardScaler(), LogisticRegression())
scores = []
for seed in range(20):
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=seed)
    scores.append(model.fit(X_train, y_train).score(X_test, y_test))
print("from", min(scores), "to", max(scores), "| mean", round(np.mean(scores), 3))
```

```text
from 0.9 to 1.0 | mean 0.955
```

With 40 rows in the test, luck alone moves the result by up to ten per cent. If you compared two models on different splits, you'd be comparing the luck.

## Cross-validation

Divide the data into `k` parts. Train on all but one, check on the one left, and repeat so that each part has been the check once:

```text
fold 1:  [check] [train] [train] [train] [train]
fold 2:  [train] [check] [train] [train] [train]
…
fold 5:  [train] [train] [train] [train] [check]
```

```python
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

X, y = load_breast_cancer(return_X_y=True)
for name, model in {
    "logistic regression": make_pipeline(StandardScaler(), LogisticRegression()),
    "tree": DecisionTreeClassifier(random_state=0),
}.items():
    s = cross_val_score(model, X, y, cv=5, scoring="roc_auc")
    print(f"{name}: {s.mean():.3f} ± {s.std():.3f}")
```

```text
logistic regression: 0.995 ± 0.004
tree: 0.916 ± 0.014
```

Now there's a mean and a spread. A difference between models that's much smaller than the spread proves nothing. The usual `k` is 5 or 10; more folds mean more training.

For classifiers `cv=5` keeps the shares of the classes in each fold (`StratifiedKFold`). For regression the rows are taken **in order**, so if the table is sorted, shuffle it: `cv=KFold(5, shuffle=True, random_state=0)`.

## Three parts, three roles

- **Training**: the model learns its weights.
- **Validation** (or cross-validation): you choose the model, the features, the threshold. You may look here many times.
- **Test**: the last measurement, once, when everything is decided.

If you choose the best of many models by the test, it stops being honest: the winner was partly just lucky on these very rows.

## When a random split lies

Ask: **what will be new at work?** The check must have the same thing new.

**Groups.** Several rows belong to one person, document or device. At work new people come, so all the rows of a person must be in one part:

```python
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import GroupKFold, KFold, cross_val_score

rng = np.random.default_rng(0)
person = np.repeat(np.arange(60), 10)                       # 60 people with 10 records each
habits = rng.normal(size=(60, 5))[person] + rng.normal(0, 0.1, (600, 5))
sick = rng.integers(0, 2, 60)[person]                       # the illness has nothing to do with the habits
model = RandomForestClassifier(50, random_state=0)
print("rows at random:", cross_val_score(model, habits, sick, cv=KFold(5, shuffle=True, random_state=0)).mean().round(2))
print("new people:    ", cross_val_score(model, habits, sick, cv=GroupKFold(5), groups=person).mean().round(2))
```

```text
rows at random: 1.0
new people:     0.56
```

The features here have no connection with the answer at all! With a random split the model simply recognized the people it had already seen. The honest result is about a coin toss.

**Time.** If you predict the future, train on the past and check on what comes later. `TimeSeriesSplit` does several such steps:

```python
import numpy as np
from sklearn.model_selection import TimeSeriesSplit

for train, test in TimeSeriesSplit(n_splits=3).split(np.arange(8)):
    print("train", train.tolist(), "-> check", test.tolist())
```

```text
train [0, 1] -> check [2, 3]
train [0, 1, 2, 3] -> check [4, 5]
train [0, 1, 2, 3, 4, 5] -> check [6, 7]
```

**Copies.** The same text or photo in both parts is the same trap. Remove duplicates before the split.

## How much to give to the test

It's the number of rows that matters and not the per cent. The error of a share is about `√(p(1−p)/n)`: with 100 rows it's ±3–5 per cent, with 10 000 less than half a per cent. For millions of rows 1% is quite enough for the test. And make sure that the rare class has at least dozens of examples there.
