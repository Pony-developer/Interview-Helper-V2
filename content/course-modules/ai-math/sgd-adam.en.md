Plain gradient descent has two weak points: each step looks at all the data, and one learning rate serves all the weights. Modern optimizers fix both.

## Batches

To make one step over a billion examples would take days. But the gradient of the loss is a **mean** over the examples, and a mean can be estimated from a sample. **Stochastic gradient descent** (SGD) takes a random **batch** for each step:

- a **batch**: the examples of one step, usually from tens to thousands;
- an **epoch**: one pass over all the data;
- the number of steps in an epoch = examples / batch size.

```python
import numpy as np

rng = np.random.default_rng(0)
X = np.column_stack([np.ones(10_000), rng.normal(size=10_000)])
y = X @ np.array([1.0, 2.0]) + rng.normal(size=10_000)

def gradient(rows, w):
    return 2 / len(rows) * X[rows].T @ (X[rows] @ w - y[rows])

w = np.zeros(2)
full = gradient(np.arange(10_000), w)
for size in (10, 100, 1000):
    errors = [np.linalg.norm(gradient(rng.choice(10_000, size), w) - full) for _ in range(300)]
    print(f"batch of {size}: the gradient is off by {np.mean(errors) / np.linalg.norm(full):.0%}")

for start in range(0, 10_000, 100):                 # one epoch, 100 steps
    w -= 0.05 * gradient(np.arange(start, start + 100), w)
print("after one epoch:", w.round(2))
```

```text
batch of 10: the gradient is off by 47%
batch of 100: the gradient is off by 16%
batch of 1000: the gradient is off by 5%
after one epoch: [0.97 2.02]
```

A batch of 100 examples is off by some 15%, but the step is a hundred times cheaper than the full one, and one pass over the data has already nearly found the answer. Between epochs the examples are shuffled.

The noise of small batches even has a use: it helps to leave saddles and poor minima. Large batches give a steadier gradient and load the graphics card better.

## Momentum

In a narrow valley the gradient points mostly across it, and the descent zigzags. **Momentum** adds inertia, like a ball rolling down:

```text
v ← β·v + g
w ← w − η·v            usually β = 0.9
```

The jumps to the left and to the right cancel each other, while the steady movement along the valley accumulates: up to 1/(1 − β) = 10 times faster.

## Adam

**Adam** goes further and gives each weight its own step size:

```text
m ← β₁·m + (1 − β₁)·g          average gradient: the direction
v ← β₂·v + (1 − β₂)·g²         average square: the usual size
m̂ = m / (1 − β₁ᵗ)              correction for the start from zero
v̂ = v / (1 − β₂ᵗ)
w ← w − η · m̂ / (√v̂ + ε)
```

Dividing by `√v̂` evens out the scales: a weight with constantly large gradients and a weight with tiny ones move about equally. The first step is almost exactly `η` for each weight, whatever the gradient:

```python
import numpy as np

g = np.array([1000.0, 0.001, -5.0])
m, v = 0.1 * g, 0.001 * g ** 2                       # the first step, from zeros
m_hat, v_hat = m / (1 - 0.9), v / (1 - 0.999)
print(0.01 * m_hat / (np.sqrt(v_hat) + 1e-8))
```

```text
[ 0.01       0.0099999 -0.01     ]
```

The usual values are β₁ = 0.9 and β₂ = 0.999. They're rarely changed, unlike the learning rate. Large language models are mostly trained with **AdamW**, a version with a proper weight decay: at each step the weights are also pulled a little towards zero.

## The price

Adam keeps two more numbers for each weight. Weights, gradients, m and v together make four copies of the model, without counting the values remembered for the backward pass. In `float32` a model with 7 billion weights needs about 112 GB for training, and only 28 GB for use. That's one of the reasons why fine-tuning methods such as LoRA train a small part of the weights.

## Schedules and safety

- **Schedule:** the rate is large at first and then decreases: large steps to find the valley, small ones to reach its bottom.
- **Warmup:** in the first steps the rate grows from zero, while the averages of Adam are still unreliable.
- **Gradient clipping:** if `‖g‖` is above a threshold, the gradient is shortened to it. One strange batch won't destroy the weights.
- **Regularization:** weight decay, dropout, early stopping. They aren't for a faster descent, but for a better result on new data.

## Which one to choose

Start with Adam or AdamW and the rate `1e-3` for small networks; for fine-tuning a large model take a much smaller one, about `1e-5` to `1e-4`. Then look at the graph of the loss, and change one thing at a time.
