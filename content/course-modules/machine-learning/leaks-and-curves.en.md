A **data leak** is when the model gets information in training that it won't have at work. There's no error message: the score just gets wonderful. That makes it the most expensive mistake in machine learning.

## A model that predicts noise

Here both the features and the answers are random, so nothing can be learned:

```python
import numpy as np
from sklearn.feature_selection import SelectKBest
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

rng = np.random.default_rng(1)
X, y = rng.normal(size=(100, 5000)), np.repeat([0, 1], 50)

best = SelectKBest(k=20).fit_transform(X, y)                       # chosen on ALL the rows
print("chosen before the split:", cross_val_score(LogisticRegression(), best, y).mean().round(2))

model = make_pipeline(SelectKBest(k=20), LogisticRegression())     # chosen inside each fold
print("chosen inside:          ", cross_val_score(model, X, y).mean().round(2))
```

```text
chosen before the split: 0.91
chosen inside:           0.53
```

Among 5000 random columns there are always a few that happen to match the answers. We chose them by looking at the rows on which we checked afterwards. The mistake is in one line, and the "result" is almost ready for publication.

## Where it leaks from

| Leak | Example | Protection |
| --- | --- | --- |
| preparation before the split | mean, scaling, choosing features on all the data | put everything into a `Pipeline` |
| a feature from the future | "number of complaints" counted today | ask when the value became known |
| the answer in disguise | `refund_id` when predicting refunds | check each feature alone |
| the same people or copies | one client in both parts | split by groups, remove copies |
| time | training on June, checking on May | split by time |
| choosing on the test | the best of 200 models | open the test once |

A **pipeline** closes the first line for good: with cross-validation all its steps are trained anew on each fold.

## How to notice

- **It's too good.** 0.99 on a task that people find hard is a reason to look, not to celebrate.
- **One feature decides everything.** Look at the importances. If the first feature is ten times ahead of the others, find out where it comes from.
- **At work it's much worse** than in the test.
- **Ask about each feature**: at the moment of the prediction, will this value already be in the database, and will it be the same?

## Learning curves

Suppose there are no leaks, but the quality isn't enough. More data or another model? The answer is in the **learning curve**: errors for different amounts of training data.

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import learning_curve
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

X, y = load_digits(return_X_y=True)
models = {
    "logistic regression": make_pipeline(StandardScaler(), LogisticRegression()),
    "tree of depth 3": DecisionTreeClassifier(max_depth=3, random_state=0),
}
for name, model in models.items():
    sizes, train, check = learning_curve(model, X, y, train_sizes=[100, 400, 1400], cv=5, shuffle=True, random_state=0)
    print(name)
    for n, a, b in zip(sizes, train.mean(axis=1), check.mean(axis=1)):
        print(f"  {n:4} examples: training {a:.2f}, check {b:.2f}")
```

```text
logistic regression
   100 examples: training 1.00, check 0.83
   400 examples: training 1.00, check 0.91
  1400 examples: training 1.00, check 0.92
tree of depth 3
   100 examples: training 0.60, check 0.39
   400 examples: training 0.53, check 0.45
  1400 examples: training 0.47, check 0.44
```

- **A gap** between training and check that gets smaller: the model has enough freedom, and more data will help. That's logistic regression here.
- **Both are close and both are bad**: the model is too simple. Ten times more data won't change anything. That's the tree of depth 3.

These two illnesses are called **variance** (the model depends too much on random details of the data) and **bias** (it's too rigid to describe the regularity). Regularization lowers the first and raises the second, and the art is to find the middle.

| | Training bad | Training good |
| --- | --- | --- |
| **Check bad** | underfitting: a more flexible model, better features | overfitting: more data, regularization, fewer features |
| **Check good** | strange: look for a mistake in the split | that's what we want |

## What's the ceiling?

Before fighting for the last per cent, find out how well people do. If two specialists agree on the topic of a letter in 90% of cases, a model with 89% has almost reached the ceiling, and what needs work is the instruction for labelling, not the model.
