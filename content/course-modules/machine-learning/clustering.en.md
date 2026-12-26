Sometimes there are no right answers: ten thousand letters, and nobody has sorted them. **Clustering** divides objects into groups so that similar ones are together. The algorithm doesn't know what the groups mean: it's a person who gives them names.

## K-means

1. Put `k` centres somewhere.
2. Each point goes to the nearest centre.
3. Each centre moves to the mean of its points.
4. Repeat 2 and 3 until nothing changes.

```python
import numpy as np
from sklearn.cluster import KMeans

rng = np.random.default_rng(0)
visits = np.r_[rng.normal(3, 1, 50), rng.normal(20, 3, 50), rng.normal(5, 1, 50)]
bill = np.r_[rng.normal(10, 2, 50), rng.normal(15, 3, 50), rng.normal(90, 9, 50)]
X = np.c_[visits, bill]
model = KMeans(n_clusters=3, n_init=10, random_state=0).fit(X)
order = np.argsort(model.cluster_centers_[:, 0])
for k in order:
    print("visits a month", model.cluster_centers_[k][0].round(1), "| bill", model.cluster_centers_[k][1].round(), "| customers", (model.labels_ == k).sum())
```

```text
visits a month 3.1 | bill 10.0 | customers 50
visits a month 5.0 | bill 88.0 | customers 50
visits a month 20.1 | bill 15.0 | customers 50
```

Now the names: "rare and thrifty", "rare, but generous", "the regulars". That's what the manager needed.

The result depends on where the centres were at the beginning, so the algorithm is started several times (`n_init`) and the best attempt is taken.

**Scale the features!** K-means measures distances, and a column in thousands will decide everything.

## How many clusters

**Inertia**, the sum of squared distances to the centres, always falls as `k` grows, so it can't be chosen by the minimum. Two hints:

- the **elbow**: after which `k` does the fall slow down sharply;
- the **silhouette**, from −1 to 1: how much closer a point is to its own cluster than to the neighbouring one.

```python
import numpy as np
from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs
from sklearn.metrics import silhouette_score

X, _ = make_blobs(400, centers=[[0, 0], [6, 0], [3, 6], [9, 7]], cluster_std=1, random_state=0)
for k in range(2, 7):
    model = KMeans(k, n_init=10, random_state=0).fit(X)
    print(f"k = {k}: inertia {model.inertia_:5.0f}, silhouette {silhouette_score(X, model.labels_):.2f}")
```

```text
k = 2: inertia  4323, silhouette 0.49
k = 3: inertia  2506, silhouette 0.55
k = 4: inertia   787, silhouette 0.69
k = 5: inertia   705, silhouette 0.60
k = 6: inertia   631, silhouette 0.50
```

But most often `k` comes from life: "we can prepare four different letters". And remember that k-means will find groups even where there are none.

## Other shapes

K-means looks for round groups of a similar size. **DBSCAN** and **HDBSCAN** look for dense places, whatever their shape, find the number of clusters themselves and mark lonely points as noise (−1):

```python
from sklearn.cluster import DBSCAN, KMeans
from sklearn.datasets import make_moons
from sklearn.metrics import adjusted_rand_score

X, truth = make_moons(400, noise=0.05, random_state=0)
print("k-means:", round(adjusted_rand_score(truth, KMeans(2, n_init=10, random_state=0).fit_predict(X)), 2))
print("DBSCAN: ", round(adjusted_rand_score(truth, DBSCAN(eps=0.2).fit_predict(X)), 2))
```

```text
k-means: 0.27
DBSCAN:  1.0
```

The adjusted Rand index compares two divisions: 1 is a full match, 0 is chance. In real life there's usually nothing to compare with.

## Is it good

There's no right answer, so ask otherwise:

- **stability**: do the groups stay the same on another half of the data and with another `random_state`?
- **sense**: read ten examples from each cluster. Can you name it in two words?
- **use**: will you do something different for different groups?

## With texts

This is where an AI engineer meets clustering most often. Turn letters into **embeddings**, cluster them, then show ten examples from each cluster to a language model and ask for a name. In an hour you'll know what customers write about, and you'll have a draft of the topics for a classifier.

Clusters also help to look over logs of an assistant: which kinds of questions are there, and in which group are there the most bad answers?
