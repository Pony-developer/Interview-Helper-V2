"0.89 on the test" is one number about thousands of different cases. Before a launch you need to know where the model is wrong, what it relies on and whether its probabilities can be believed.

## Look at the mistakes

Take fifty wrong answers and read them. Write next to each one the reason: a wrong label, too little information, a rare case, a missing feature. After an hour you'll have a plan of work sorted by benefit.

Then count the quality **by groups**: by city, language, type of customer, length of text.

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(0)
language = rng.choice(["en", "uk", "pl"], 2000, p=[0.8, 0.15, 0.05])
right = rng.random(2000) < pd.Series(language).map({"en": 0.93, "uk": 0.85, "pl": 0.55})
print("overall:", right.mean().round(2))
print(right.groupby(language).agg(["size", "mean"]).round(2))
```

```text
overall: 0.91
    size  mean
en  1588  0.93
pl   100  0.62
uk   312  0.86
```

91% overall hides the fact that more than a third of the answers to Polish letters are wrong. A small group hardly moves the mean, so it will stay unnoticed until you count it separately.

If the groups are people (sex, age, region), it's also a question of justice and often of law. A model learns from history together with its prejudices, and throwing out the column "sex" doesn't help: other columns hint at it.

## What the model relies on

**Permutation importance**: shuffle the values of one column in the test data and see how much worse the model has become. It works for any model.

```python
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance

rng = np.random.default_rng(0)
n = 1500
income, age, noise = rng.normal(size=n), rng.normal(size=n), rng.normal(size=n)
y = (income + 0.4 * age + rng.normal(0, 0.5, n) > 0).astype(int)
X = np.c_[income, age, noise]
model = RandomForestClassifier(100, random_state=0).fit(X[:1000], y[:1000])
result = permutation_importance(model, X[1000:], y[1000:], n_repeats=10, random_state=0)
for name, drop in zip(["income", "age", "noise"], result.importances_mean):
    print(f"{name}: the accuracy falls by {drop:.2f}")
```

```text
income: the accuracy falls by 0.32
age: the accuracy falls by 0.08
noise: the accuracy falls by 0.00
```

- Compute it on **test** data. On the training data even noise looks important.
- Two similar features replace each other, and both may show zero.
- The built-in `feature_importances_` of forests exaggerates the importance of columns with many different values.

Importance tells how much the **model** uses a feature, and not whether it's the cause in life.

**Partial dependence** (`PartialDependenceDisplay`) shows how the mean answer changes when one feature changes. It's a good way to notice something absurd: the price falling as the area grows.

For one particular decision ("why was I refused?") people use **SHAP**: it divides the prediction into contributions of the features. For a linear model the contributions are just weight × value, as in your practice about flats.

## Can the probabilities be believed

If a model says 0.8, it should come true in 80% of cases. Such a model is called **calibrated**. Many aren't:

```python
import numpy as np
from sklearn.calibration import CalibratedClassifierCV
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import GaussianNB

X, y = make_classification(20000, 20, n_informative=2, n_redundant=16, class_sep=0.6, random_state=0)
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0)
for name, model in {"naive Bayes": GaussianNB(), "calibrated": CalibratedClassifierCV(GaussianNB(), method="isotonic")}.items():
    p = model.fit(X_train, y_train).predict_proba(X_test)[:, 1]
    sure = p > 0.9
    print(f"{name}: promised {p[sure].mean():.2f}, came true {y_test[sure].mean():.2f}")
```

```text
naive Bayes: promised 0.99, came true 0.83
calibrated: promised 0.98, came true 0.98
```

Calibration matters when you **count** with probabilities: the expected loss, a threshold by costs, a queue "first those who are at 90%". If only the order is important, it isn't needed. Oversampling and `class_weight` spoil it, and `CalibratedClassifierCV` repairs it on separate data.

Language models have the same illness: "I'm 95% sure" in their text isn't a measured probability.

## A page about the model

At the end write a **model card**: what it's for and what it isn't for, on which data it was trained, the metrics overall and by groups, known weaknesses, who's responsible. Half a year later it will save you a week.
