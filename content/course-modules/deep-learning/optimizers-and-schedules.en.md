The gradient tells where to go. How to walk is decided by the **optimizer** and the **learning rate**. In the mathematics course you wrote SGD, momentum and Adam. Now let's see what people really use for training networks.

## The most important number

If you may tune only one setting, tune the learning rate:

```python
import numpy as np
from sklearn.datasets import load_digits

X, y = load_digits(return_X_y=True)
X = X / 16

def accuracy(lr):
    rng = np.random.default_rng(0)
    W1, W2 = rng.normal(0, 0.15, (64, 32)), rng.normal(0, 0.15, (32, 10))
    for _ in range(5):
        for rows in rng.permutation(1500).reshape(-1, 50):
            h = np.maximum(0, X[rows] @ W1)
            z = h @ W2
            g = np.exp(z - z.max(axis=1, keepdims=True))
            g /= g.sum(axis=1, keepdims=True)
            g[np.arange(50), y[rows]] -= 1
            W1, W2 = W1 - lr / 50 * X[rows].T @ ((g @ W2.T) * (h > 0)), W2 - lr / 50 * h.T @ g
    return ((np.maximum(0, X[1500:] @ W1) @ W2).argmax(axis=1) == y[1500:]).mean()

for lr in (0.001, 0.01, 0.1, 1, 10, 100):
    print(f"rate {lr}: {accuracy(lr):.2f}")
```

```text
rate 0.001: 0.17
rate 0.01: 0.36
rate 0.1: 0.82
rate 1: 0.90
rate 10: 0.09
rate 100: 0.09
```

Too small, and the network has hardly moved in the same time. Too large, and it jumps over the valley or breaks completely. Try by orders of magnitude: 1e-2, 1e-3, 1e-4. For Adam the usual start is **3e-4…1e-3**, for fine-tuning a ready model 1e-5…5e-5.

## AdamW

**Adam** gives every weight its own step: the gradient is divided by its usual size, so that rarely used weights don't lag behind. **AdamW** adds a proper **weight decay**: at each step the weights shrink a little.

It's a form of L2 regularization, but it's done directly and not through the gradient. In ordinary Adam the penalty would get divided along with the gradient and would hardly work.

```python
optimizer = torch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.01)
```

This is the default choice for transformers. The decay is usually not applied to biases and normalization layers. SGD with momentum is still used for images: it needs more careful tuning, but sometimes gives a slightly better result.

## A schedule

At the beginning large steps are needed, at the end small ones, so as to settle at the bottom. And the very first steps have to be careful, since the network is random and Adam hasn't gathered statistics yet:

```python
import math

def rate(step, warmup=100, total=1000, peak=1.0):
    if step < warmup:
        return peak * (step + 1) / warmup
    return peak * (1 + math.cos(math.pi * (step - warmup) / (total - warmup))) / 2

for step in (0, 50, 100, 300, 550, 800, 1000):
    print(f"{step:4} {rate(step):.2f} " + "█" * round(30 * rate(step)))
```

```text
   0 0.01 
  50 0.51 ███████████████
 100 1.00 ██████████████████████████████
 300 0.88 ██████████████████████████
 550 0.50 ███████████████
 800 0.12 ████
1000 0.00
```

**Warmup, then a cosine**: this is how most language models are trained. In PyTorch there's `torch.optim.lr_scheduler`, and `scheduler.step()` is called after each `optimizer.step()`.

## Clipping

Sometimes one unlucky batch gives an enormous gradient, and a step along it destroys what's been learned in hours. So the common length of all the gradients is limited:

```python
loss.backward()
torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
optimizer.step()
```

All the gradients shrink by the same factor, so the direction stays the same. Write this norm to the log: a sudden jump is the first sign of trouble.

## The batch size

- A **larger** batch means a more exact gradient and better use of the graphics card, but fewer steps per epoch.
- A **smaller** one means a noisy gradient. That's not always bad: noise helps to get out of narrow pits.

If you increase the batch, increase the learning rate as well. Usually the batch is as large as fits into memory: 32, 64, 128.

What if the memory isn't enough? **Gradient accumulation**: add up the gradients of several small batches and take one step. The result is the same as with a large batch.

## Less memory, more speed

**Mixed precision**: compute in 16-bit numbers and keep the weights in 32-bit ones. It's up to twice as fast and takes nearly half the memory:

```python
with torch.amp.autocast(device_type="cuda", dtype=torch.bfloat16):
    loss = loss_fn(model(x), y)
loss.backward()
```

`bfloat16` has the same range as `float32`, only fewer digits. The older `float16` easily gets zeros in gradients and needs `torch.amp.GradScaler`. Another easy step is `model = torch.compile(model)`.
