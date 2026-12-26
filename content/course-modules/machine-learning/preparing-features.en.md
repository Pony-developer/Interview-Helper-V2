Models take a table of numbers. Life gives gaps, cities, dates and texts. The preparation often decides more than the choice of a model.

## Categories

A linear model multiplies a value by a weight, so "Kyiv = 0, Lviv = 1, Odesa = 2" would mean that Odesa is twice Lviv. **One-hot** encoding makes a separate column for each value:

```python
import pandas as pd
from sklearn.preprocessing import OneHotEncoder

train = pd.DataFrame({"city": ["Kyiv", "Lviv", "Odesa", "Kyiv"]})
encoder = OneHotEncoder(handle_unknown="ignore", sparse_output=False).set_output(transform="pandas")
print(encoder.fit_transform(train))
print("a new city:", encoder.transform(pd.DataFrame({"city": ["Paris"]})).to_numpy())
```

```text
   city_Kyiv  city_Lviv  city_Odesa
0        1.0        0.0         0.0
1        0.0        1.0         0.0
2        0.0        0.0         1.0
3        1.0        0.0         0.0
a new city: [[0. 0. 0.]]
```

`handle_unknown="ignore"` is important: sooner or later a value will come that wasn't in training, and the service must not fall because of it. Why not `pd.get_dummies`? It doesn't remember the training columns, so for a new table it would make other ones.

If the categories have an order ("small", "medium", "large"), use `OrdinalEncoder` with that order. If there are thousands of them, look at the next lecture.

## Scale

Models that measure distances or limit weights are confused by different units:

```python
import numpy as np
from sklearn.datasets import load_wine
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_wine(return_X_y=True)
print("the largest feature:", X.max(), "| the smallest:", X.max(axis=0).min())
print("neighbours as is:      ", cross_val_score(KNeighborsClassifier(), X, y).mean().round(2))
print("neighbours with scaling:", cross_val_score(make_pipeline(StandardScaler(), KNeighborsClassifier()), X, y).mean().round(2))
```

```text
the largest feature: 1680.0 | the smallest: 0.66
neighbours as is:       0.69
neighbours with scaling: 0.95
```

Without scaling the distance is decided by the one feature that's in the thousands. `StandardScaler` makes the mean 0 and the deviation 1. If there are outliers, `RobustScaler` is better, and for long tails take the logarithm first. Trees and forests don't need scaling.

## Everything in one pipeline

The steps are different for different columns. `ColumnTransformer` brings them together, and `Pipeline` joins the preparation with the model:

```python
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

df = pd.DataFrame({
    "age": [25, 40, np.nan, 31, 58, 45, 22, 36],
    "city": ["Kyiv", "Lviv", "Kyiv", "Odesa", "Lviv", "Kyiv", "Odesa", "Kyiv"],
    "bought": [0, 1, 0, 0, 1, 1, 0, 0],
})
prepare = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), ["age"]),
    ("cat", OneHotEncoder(handle_unknown="ignore"), ["city"]),
])
model = make_pipeline(prepare, LogisticRegression()).fit(df[["age", "city"]], df["bought"])
print(model[0].get_feature_names_out().tolist())
print(model.predict(pd.DataFrame({"age": [np.nan, 60], "city": ["Paris", "Lviv"]})))
```

```text
['num__age', 'cat__city_Kyiv', 'cat__city_Lviv', 'cat__city_Odesa']
[0 1]
```

Why it's better than separate steps:

1. **No leaks.** During cross-validation the median, the scale and the list of cities are learned anew on each training part.
2. **The same at work.** The service gets a raw row, and the pipeline prepares it exactly as in training. Two copies of the preparation code, one for training and one for the service, always drift apart.
3. **One object** to save, move and tune.

## Gaps

- `SimpleImputer(strategy="median")` for numbers; `add_indicator=True` adds a column "it was missing here".
- For categories a separate value, "unknown".
- Gradient boosting (`HistGradientBoosting…`) accepts gaps as they are.

## Check what comes out

After the preparation look at the size and the names of the columns. If 5 columns have turned into 40 000, one of them was probably an identifier. And an identifier isn't a feature: the model would remember people and not regularities.
