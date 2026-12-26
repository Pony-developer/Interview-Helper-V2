A table may have hundreds of columns, and an embedding has 1500 numbers. Many of them repeat each other, and that can be used.

## PCA

**Principal component analysis** finds the directions along which the data varies the most, and keeps only the first few. You know the mathematics of it, the SVD, from the previous course.

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_digits(return_X_y=True)                      # pictures of 8 × 8 = 64 pixels
share = PCA().fit(X).explained_variance_ratio_.cumsum()
print("variance kept by 2, 10, 30 components:", share[[1, 9, 29]].round(2).tolist())
for n in (2, 10, 30, 64):
    model = make_pipeline(PCA(n, random_state=0), StandardScaler(), LogisticRegression(max_iter=1000))
    print(f"{n:2} numbers instead of 64: accuracy {cross_val_score(model, X, y).mean():.2f}")
```

```text
variance kept by 2, 10, 30 components: [0.29, 0.74, 0.96]
 2 numbers instead of 64: accuracy 0.58
10 numbers instead of 64: accuracy 0.89
30 numbers instead of 64: accuracy 0.91
64 numbers instead of 64: accuracy 0.91
```

Half of the numbers carry almost everything. What it's used for: to speed up and shrink data, to remove noise, to look at it on a flat chart.

- Standardize the columns if they're in different units.
- PCA is learned from data, so it stands inside the pipeline.
- Components are mixtures of columns, and they're hard to explain to people.
- The largest variance isn't always what's important for the answer.

## Pictures: t-SNE and UMAP

To see groups in a cloud of embeddings, people use **t-SNE** and **UMAP**. They place the points on a plane so that neighbours stay neighbours. The pictures are beautiful and easy to misread:

- distances between far groups and the sizes of groups mean almost nothing;
- with other settings the picture will be different, and groups may appear even in noise.

Use them to look and to find questions, not to prove anything, and don't cluster on the coordinates of such a picture without a check.

## Anomalies

An **anomaly** is a row that's unlike the rest: a broken sensor, a fraud, an attack, a failure. There are usually few labels or none, so one learns what's **ordinary** and looks for what doesn't fit.

One column: count how far a value is from the median, in units of the usual spread. The mean won't do, since the anomaly itself moves it.

Many columns: each value may be ordinary, and the combination may not. A processor load of 10% is fine, a thousand requests a second is fine, but not both together. **Isolation Forest** cuts the data at random: a strange point is separated from the others in a few cuts.

```python
import numpy as np
from sklearn.ensemble import IsolationForest

rng = np.random.default_rng(0)
requests = rng.uniform(100, 1000, 1000)
usual = np.c_[requests, requests / 12 + rng.normal(0, 3, 1000)]           # load follows requests
strange = np.array([[1000.0, 10.0], [120.0, 80.0]])
model = IsolationForest(random_state=0).fit(usual)
print("usual rows marked:", (model.predict(usual) == -1).mean() < 0.35, "| strange:", model.predict(strange))
print("stranger than every usual one:", (model.score_samples(strange).max() < model.score_samples(usual)).mean() > 0.95)
```

```text
usual rows marked: True | strange: [-1 -1]
stranger than every usual one: True
```

Another way is **reconstruction**: compress the rows with PCA (or a neural network) and restore them. What's ordinary is restored well, and what's strange isn't. You'll write this in the practice.

## What to do with them

- The threshold is chosen by the strength of the team: "we can look at 20 cases a day". So measure the **precision among the first 20**.
- Unusual doesn't mean bad. It may be a new large customer.
- The answers of those who check are labels. When there are several hundred, train an ordinary classifier: it nearly always beats a detector that knows nothing about the aim.
- Watch the detector itself: a growing share of anomalies often means that not the world has gone mad, but the data has changed.
