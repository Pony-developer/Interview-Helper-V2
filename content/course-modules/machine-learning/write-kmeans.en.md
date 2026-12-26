Write k-means and compare it with the one from scikit-learn. To make the result the same every time, choose the first centres without chance.

- `first_centres(X, k)`: the first centre is row 0. Each next one is the row whose distance to the **nearest** of the already chosen centres is the largest;
- `KMeans.fit(X)`: repeat two steps until the labels stop changing: each point goes to the nearest centre; each centre moves to the mean of its points (if a centre has none, it stays where it was). Keep `centres`, `labels` and `inertia`, the sum of squared distances from the points to their nearest centres. Return `self`;
- `KMeans.predict(X)`: the number of the nearest centre for each row;
- `choose_k(X, options)`: the `k` for which `silhouette_score` of your clusters is the largest.

The name of the class is the same as in scikit-learn, so theirs is imported as `SklearnKMeans`.

## Expected output

```text
[[0.0, 0.0], [10.0, 0.0], [0.0, 6.0]]
groups found: True | sizes: [50, 50, 50, 50]
each centre is the mean of its points: True
new points: True
inertia as in scikit-learn: True
inertia always falls: True | so choose by silhouette: 4
```
