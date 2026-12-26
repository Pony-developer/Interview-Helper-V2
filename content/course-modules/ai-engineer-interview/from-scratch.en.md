"Implement it in NumPy without ready-made libraries" is a frequent request. They don't check your memory of formulas here, but whether you understand what's inside, and whether you can work with arrays.

## What's asked for most often

| Task | The core of the solution | The trap |
|---|---|---|
| kNN | distances, `argsort`, a vote | a Python loop over pairs |
| k-means | assign → average → repeat | an empty cluster |
| linear and logistic regression | the gradient `X.T @ (p - y) / n` | forgetting the average or the bias |
| softmax and cross-entropy | subtract the maximum, a logarithm | an overflow of `exp` |
| ROC AUC | the sum of ranks | equal scores |
| attention | `softmax(QKᵀ/√d)V` | the axis and the mask |

## The order at the board

1. **The shapes.** Write at the top: `X: (n, d)`, `w: (d,)`, `y: (n,)`. Half of the mistakes are visible at once.
2. **The formula in words**: "the average error times the feature".
3. **The code without loops** over examples. If you can't do it at once, write it with a loop, and then replace it.
4. **A check on a case with a known answer**: data that you've made yourself, or two points by hand.

```python
import numpy as np

rng = np.random.default_rng(0)
X = rng.normal(size=(200, 3))                          # X: (n, d)
y = X @ [2.0, -1.0, 0.0] + 0.5 + rng.normal(0, 0.1, 200)   # y: (n,), we know the answer in advance

w, b = np.zeros(3), 0.0                                # w: (d,)
for _ in range(200):
    error = X @ w + b - y                              # (n, d) @ (d,) - (n,) = (n,)
    w -= 0.1 * X.T @ error / len(y)                    # (d, n) @ (n,) = (d,)
    b -= 0.1 * error.mean()
print("w:", w.round(2), "b:", round(b, 2))

a, c = rng.normal(size=(2, 3)), rng.normal(size=(4, 3))
slow = np.array([[((p - q) ** 2).sum() for q in c] for p in a])
fast = ((a[:, None] - c[None]) ** 2).sum(-1)           # (2, 1, 3) - (1, 4, 3) = (2, 4, 3) -> (2, 4)
print("distances:", fast.shape, np.allclose(slow, fast))
wrong = rng.normal(size=(200, 1)) - y
print("the silent error:", wrong.shape)
```

```text
w: [ 1.99 -1.01  0.01] b: 0.5
distances: (2, 4) True
the silent error: (200, 200)
```

The last line is the most insidious mistake in NumPy: `(200, 1)` minus `(200,)` gives not 200 numbers but a table of 200 by 200. There'll be no exception, only a strange result. So say the shapes aloud.

## Numbers that break

- `exp(1000)` is infinity. Before a softmax subtract the maximum, and calculate the logarithm of a probability directly from the logits.
- `log(0)` is minus infinity.
- Don't compare floating-point numbers with `==`.
- Division by a standard deviation that's equal to zero: a constant feature.

If you name such a place before being asked, that's a sign of a person who has done it in real work.

## "How did you choose it?"

After the code there's almost always a talk about choice. A frame that suits any question:

> "We had **these conditions**: 40,000 rows, an answer within 50 ms. I compared **three options** with a simple baseline. I chose boosting: recall 0.81 against 0.74 for logistic regression with the same precision. **The price**: it's harder to explain, so we added an explanation for each decision. **If there were more data**, I'd look again."

The conditions, the options, the choice with a number, the price, what would change your mind. The name of the algorithm here is the least important part.
