Four functions that are asked for at the board most often. NumPy only, and no loops over examples (a loop over the steps of training is fine).

`knn(train_x, train_y, x, k)`: for each row of `x` find the `k` nearest rows of `train_x` (Euclidean distance; if equal, the one that comes earlier) and return the class which occurs the most often among them; if equal, the smaller one. The classes are whole numbers from 0. The result is an array.

`roc_auc(y, scores)`: the probability that a positive example (1) has a higher score than a negative one (0); equal scores count as half. If there are no examples of one of the classes, return `None`. There may be 200,000 examples, so comparing all the pairs won't do: sort, and use ranks. Equal scores get the average rank.

`log_loss(y, logits)`: the average cross-entropy from **logits**, without infinities even for 1000 and −1000. A hint: for one example it's `log(1 + exp(z)) - y * z`, and there's `np.logaddexp`.

`fit_logistic(x, y, l2, rate=0.5, steps=3000)`: logistic regression by gradient descent from zeros. We minimize `log_loss + l2 / 2 * sum(w²)`, and the bias isn't penalized. Return `(w, b)`.

The checks compare your results with scikit-learn.

## Expected output

```text
knn: [0 2 0] [1 1]
like scikit-learn: True
auc: 0.75 0.5 0.0 None
many, with equal ones: True | quickly: True
loss: 0.3778 0.0 1000.0
l2 = 0.0: [ 1.5  -0.77  0.28] 0.34 | like scikit-learn: True
l2 = 0.1: [ 0.75 -0.51  0.09] 0.26 | like scikit-learn: True
```
