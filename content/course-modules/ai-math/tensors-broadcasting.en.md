A number has no axes, a vector has one, a matrix two. An array with any number of axes is called a **tensor** in machine learning. It's nothing mysterious: a table of tables.

| Shape | What it may be |
| --- | --- |
| `(768,)` | the embedding of one token |
| `(12, 768)` | a text of 12 tokens |
| `(32, 12, 768)` | a batch of 32 such texts |
| `(32, 3, 224, 224)` | 32 color pictures: channels, height, width |

## Axes

Functions such as `sum`, `mean` and `max` take an `axis`. The axis you name is the one that **disappears**:

```python
import numpy as np

X = np.arange(24).reshape(2, 3, 4)       # batch, tokens, dims
print(X.sum(axis=0).shape, X.sum(axis=1).shape, X.sum(axis=-1).shape)

table = np.array([[1, 2, 3], [4, 5, 6]])
print(table.sum(axis=0), table.sum(axis=1), table.sum(axis=1, keepdims=True).shape)
```

```text
(3, 4) (2, 4) (2, 3)
[5 7 9] [ 6 15] (2, 1)
```

`axis=-1` is the last one. `keepdims=True` keeps the axis with the size 1, which is needed for the next trick.

## Broadcasting

What if the shapes differ? NumPy and PyTorch compare them **from the right**. Two sizes fit if they're equal or one of them is 1; then the small one is repeated.

```text
(100, 3)        (32, 12, 768)        (100, 3)
     (3,)       (32,  1, 768)        (100,)
→ (100, 3)      → (32, 12, 768)      → error: 3 and 100
```

```python
import numpy as np

X = np.array([[1.0, 10.0], [3.0, 30.0]])
print(X - X.mean(axis=0))                               # every column around zero
print(X / X.sum(axis=1, keepdims=True))                 # every row sums to 1
print(np.array([1, 2, 3]).reshape(3, 1) * np.array([10, 20]))
```

```text
[[ -1. -10.]
 [  1.  10.]]
[[0.09090909 0.90909091]
 [0.09090909 0.90909091]]
[[10 20]
 [20 40]
 [30 60]]
```

Without `keepdims` the second line would divide wrongly, and on a **square** matrix it would do so without an error. That's one of the nastiest bugs in numerical code: check the shapes with `assert x.shape == (n, d)`.

## Changing the shape

- `reshape` keeps the order of the numbers and cuts them anew: `(2, 6)` into `(3, 4)`; `-1` means "work it out";
- `transpose` and `swapaxes` swap axes, so the numbers get a new order.

They aren't interchangeable:

```python
import numpy as np

A = np.array([[1, 2, 3], [4, 5, 6]])
print(A.reshape(3, 2).tolist())
print(A.T.tolist())
print(A.reshape(-1).tolist())
```

```text
[[1, 2], [3, 4], [5, 6]]
[[1, 4], [2, 5], [3, 6]]
[1, 2, 3, 4, 5, 6]
```

## Multiplying batches

With more than two axes `@` multiplies the last two and repeats it for the others: `(32, 12, 768) @ (768, 64)` gives `(32, 12, 64)`.

When there are many axes, `einsum` says plainly what goes where: letters that aren't in the answer are summed.

```python
import numpy as np

Q = np.ones((32, 12, 64))
K = np.ones((32, 12, 64))
print((Q @ np.swapaxes(K, -1, -2)).shape)
print(np.einsum("bqd,bkd->bqk", Q, K).shape)
```

```text
(32, 12, 12)
(32, 12, 12)
```

This very product, "every token with every token", is the heart of attention. You'll write it in the next practice.

## Precision

Weights are stored as `float32`, `float16` or even in 4 bits. Fewer bits mean less memory and less accuracy: a model with 7 billion weights takes 28 GB in `float32`, 14 GB in `float16` and about 3.5 GB in 4 bits. That's what **quantization** is about.
