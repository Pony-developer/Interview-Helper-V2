You can compute the loss and its gradient. All that remains is to go downhill:

```text
w ← w − η · ∇L(w)
```

`η` (eta) is the **learning rate**. Repeat until the loss stops falling. This short loop trains everything, from a line through five points to models with hundreds of billions of weights.

```python
import numpy as np

X = np.array([[1.0, 1.0], [1.0, 2.0], [1.0, 3.0], [1.0, 4.0]])     # a column of ones and a feature
y = np.array([3.0, 5.0, 7.0, 9.0])                                 # y = 1 + 2x
w = np.zeros(2)

for step in range(501):
    errors = X @ w - y
    if step % 100 == 0:
        print(step, "loss", round(float(np.mean(errors ** 2)), 5), "w", w.round(3))
    w = w - 0.1 * 2 / len(y) * X.T @ errors
```

```text
0 loss 41.0 w [0. 0.]
100 loss 3e-05 w [0.986 2.005]
200 loss 0.0 w [0.999 2.   ]
300 loss 0.0 w [1. 2.]
400 loss 0.0 w [1. 2.]
500 loss 0.0 w [1. 2.]
```

At first the loss falls quickly, then more and more slowly: near the bottom the slope is small, and so are the steps.

## The learning rate

The most important setting of training. See what it does with the simplest function, `f(w) = w²`, whose gradient is `2w`:

```python
for rate in (0.01, 0.3, 0.95, 1.05):
    w, path = 1.0, []
    for step in range(20):
        w = w - rate * 2 * w
        path.append(w)
    print(f"rate {rate}: {path[0]:.2f} {path[1]:.2f} {path[2]:.2f} ... {path[-1]:.4f}")
```

```text
rate 0.01: 0.98 0.96 0.94 ... 0.6676
rate 0.3: 0.40 0.16 0.06 ... 0.0000
rate 0.95: -0.90 0.81 -0.73 ... 0.1216
rate 1.05: -1.10 1.21 -1.33 ... 6.7275
```

| Rate | What happens |
| --- | --- |
| too small | it moves in the right direction, but you'll wait forever |
| good | a few steps and it's there |
| large | it jumps from one side of the valley to the other |
| too large | every jump is longer than the previous one: the loss goes to `inf` and `nan` |

In practice people try values on a logarithmic scale, `0.1, 0.01, 0.001…`, and look at the graph of the loss.

## Scale

Let one feature be the area of a flat, up to 200, and the other the share of the balcony, up to 0.1. Then the loss is a **long narrow valley**: very steep in one direction, almost flat in the other. A rate that doesn't blow up the first is too small for the second.

The remedy is to **standardize** each feature: subtract the mean, divide by the standard deviation. The valley becomes round, and one rate suits all the weights. Two rules:

- compute the mean and the deviation only on the training data, and apply the **same** numbers to new data;
- normalization layers inside deep networks do a similar thing for the same reason.

## Will it find the best minimum?

If the function is **convex**, shaped like a bowl, there's only one minimum and the descent finds it. Linear and logistic regression are like that.

Neural networks aren't convex. There are many minima, plateaus and saddles, and where you arrive depends on where you start:

```python
def f(x):
    return x ** 4 - 3 * x ** 2 + x

def slope(x):
    return 4 * x ** 3 - 6 * x + 1

for start in (-2.0, 2.0):
    x = start
    for _ in range(200):
        x -= 0.01 * slope(x)
    print("from", start, "to", round(x, 3), "with f =", round(f(x), 3))
```

```text
from -2.0 to -1.301 with f = -3.514
from 2.0 to 1.131 with f = -1.07
```

In practice this frightens less than it seems. In large networks many different minima are about equally good, and for a model it's more important to work on new data than to reach the very bottom on the training set.

## When to stop

- the loss on the **validation** set, which isn't used for training, no longer falls: this is **early stopping**;
- the budget is over.

If the training loss keeps falling while the validation loss grows, the model is memorizing the examples: that's **overfitting**.
