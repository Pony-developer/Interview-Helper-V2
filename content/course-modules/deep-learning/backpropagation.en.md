To train a network, one has to know for each weight in which direction the loss falls. There may be billions of weights. **Backpropagation** finds all the derivatives in one pass, and it's the chain rule that you know from the mathematics course, only with matrices.

## Forth and back

1. **Forward**: compute the answer, remembering the input of each layer.
2. **Loss**: one number, how bad the answer is.
3. **Backward**: from the loss to the input. Each layer gets the gradient by its output and has to answer two questions: what's the gradient by **my weights** (to train them) and by **my input** (to pass it further back).

For the parts of an MLP the answers are short. `g` is the gradient that came from above:

| Layer | Forward | By the weights | By the input |
| --- | --- | --- | --- |
| linear | `x @ W + b` | `dW = x.T @ g`, `db = g.sum(axis=0)` | `g @ W.T` |
| ReLU | `max(0, x)` | none | `g * (x > 0)` |
| softmax + cross-entropy | a number | none | `(p − y) / n` |

There's no need to memorize where to transpose: **a gradient has the same shape as what it's taken by**. `W` is 64 × 32, the only way to get such a shape from `x` (100 × 64) and `g` (100 × 32) is `x.T @ g`.

```python
import numpy as np

rng = np.random.default_rng(0)
x, y = rng.normal(size=(100, 64)), rng.integers(0, 10, 100)
W1, W2 = rng.normal(0, 0.1, (64, 32)), rng.normal(0, 0.1, (32, 10))

def loss():
    global h, p
    h = np.maximum(0, x @ W1)
    z = h @ W2
    p = np.exp(z - z.max(axis=1, keepdims=True))
    p /= p.sum(axis=1, keepdims=True)
    return -np.log(p[np.arange(100), y]).mean()

loss()
g = p.copy()
g[np.arange(100), y] -= 1                        # p − y
g /= 100
dW2 = h.T @ g
dW1 = x.T @ ((g @ W2.T) * (h > 0))

W1[5, 7] += 1e-5; up = loss()                    # check one weight in the slow way
W1[5, 7] -= 2e-5; down = loss()
print("shapes:", dW1.shape, dW2.shape)
print("backward:", dW1[5, 7].round(6), "| by definition:", ((up - down) / 2e-5).round(6))
```

```text
shapes: (64, 32) (32, 10)
backward: -0.006228 | by definition: -0.006228
```

If you write a layer yourself, always check it like this. A mistake in a gradient doesn't raise an error: the network just trains a little worse.

## Why from the end

The slow way needs two passes for **each** weight: for 2400 weights that's 4800 passes. Backpropagation gives all of them for the price of about one more pass. This works because the loss is a single number, so going from it we only carry one gradient per value.

The price is memory. The inputs of all the layers have to be kept until the way back, so training takes several times more memory than just using the model. That's why at work the gradient is turned off (`torch.no_grad()`).

## A step

After the backward pass each weight takes a small step against its gradient: `W -= lr * dW`. All together it's one **training step** on one batch. An **epoch** is one pass over all the data.

```python
import numpy as np
from sklearn.datasets import load_digits

X, y = load_digits(return_X_y=True)
X = X / 16
rng = np.random.default_rng(0)
W1, W2 = rng.normal(0, 0.1, (64, 32)), rng.normal(0, 0.1, (32, 10))
for epoch in range(1, 13):
    for rows in rng.permutation(1500).reshape(-1, 50):
        x, h = X[rows], np.maximum(0, X[rows] @ W1)
        p = np.exp(h @ W2)
        p /= p.sum(axis=1, keepdims=True)
        p[np.arange(50), y[rows]] -= 1
        g = p / 50
        W1, W2 = W1 - 0.5 * x.T @ ((g @ W2.T) * (h > 0)), W2 - 0.5 * h.T @ g
    if epoch in (1, 2, 4, 12):
        right = (np.maximum(0, X[1500:] @ W1) @ W2).argmax(axis=1) == y[1500:]
        print(f"epoch {epoch:2}: accuracy on new digits {right.mean():.2f}")
```

```text
epoch  1: accuracy on new digits 0.77
epoch  2: accuracy on new digits 0.87
epoch  4: accuracy on new digits 0.85
epoch 12: accuracy on new digits 0.90
```

A network that reads handwritten digits, in twenty lines and without a library. Everything else in this course is better layers, better steps and more convenient tools.

## Automatic differentiation

Nobody writes `backward` for whole networks by hand. PyTorch remembers which operations were performed and applies the rule of each of them in reverse order. This is **autograd**, and you wrote a small one in the mathematics course. But knowing what's inside, you'll understand why memory runs out, why a gradient has disappeared, and what `None` in `weight.grad` means.
