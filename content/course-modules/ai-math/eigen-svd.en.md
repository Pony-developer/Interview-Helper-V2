A large matrix seems to do something complicated. Often it's a few simple actions put together. **Decompositions** find them.

## Eigenvectors

Most vectors change their direction when multiplied by a matrix. Some don't: they're only stretched. These are the **eigenvectors**, and the factor λ is the **eigenvalue**:

```text
A·v = λ·v
```

```python
import numpy as np

A = np.array([[2.0, 1.0], [1.0, 2.0]])
values, vectors = np.linalg.eigh(A)          # for symmetric matrices, ascending order
print(values.round(6))
v = np.array([1.0, 1.0])
print(A @ v, A @ np.array([1.0, -1.0]), A @ np.array([1.0, 0.0]))
```

```text
[1. 3.]
[3. 3.] [ 1. -1.] [2. 1.]
```

The arrow (1, 1) becomes three times longer, (1, −1) doesn't change, and all the others are turned. In these two directions the matrix is as simple as a pair of numbers.

If you apply a matrix again and again, the direction with the largest |λ| wins. That's how Google's PageRank ranked pages, and it's also why gradients in deep networks explode (|λ| > 1) or vanish (|λ| < 1).

## SVD

Eigenvectors exist only for square matrices, and not for all of them. The **singular value decomposition** always exists:

```text
M = U · S · Vᵀ          turn · stretch · turn
```

`S` has the **singular values** on its diagonal, from the largest down. Written differently, a matrix is a sum of simple layers of rank 1, the most important first:

```text
M = s₁·u₁v₁ᵀ + s₂·u₂v₂ᵀ + …
```

Drop the small ones, and you get the best possible approximation of this rank:

```python
import numpy as np

M = np.array([[5.0, 4.0, 1.0], [4.0, 5.0, 1.0], [1.0, 1.0, 5.0], [0.0, 1.0, 4.0]])   # users and films
U, s, Vt = np.linalg.svd(M, full_matrices=False)
print("singular values:", s.round(2))

rank = 2
print((U[:, :rank] * s[:rank] @ Vt[:rank]).round(1))
```

```text
singular values: [9.68 5.75 1.14]
[[4.5 4.5 0.9]
 [4.5 4.5 1.1]
 [0.8 1.3 5. ]
 [0.3 0.7 4. ]]
```

Two numbers per user and two per film were enough to restore every rating to within half a point. The two hidden dimensions are something like "likes comedies" and "likes thrillers", found without anyone naming them.

**Where you'll meet it.** LoRA fine-tunes a huge model by training a small addition of low rank: instead of a matrix (4096, 4096) two matrices (4096, 8) and (8, 4096). Recommendations and the compression of models rest on the same idea.

## PCA

**Principal component analysis** answers: in which directions does the data spread the most? The recipe is to center the data and take its SVD. The rows of `Vᵀ` are the directions, and the squares of the singular values are proportional to the spread along them.

```python
import numpy as np

rng = np.random.default_rng(0)
hidden = rng.normal(size=(200, 1))
X = hidden @ np.array([[3.0, 1.0, 2.0]]) + 0.1 * rng.normal(size=(200, 3))

centered = X - X.mean(axis=0)
U, s, Vt = np.linalg.svd(centered, full_matrices=False)
print("share of the spread:", (s**2 / (s**2).sum()).round(3))
direction = Vt[0] * np.sign(Vt[0, 0])
print("main direction:", direction.round(2))
print("one number per point:", (centered @ direction).shape)
```

```text
share of the spread: [0.998 0.001 0.001]
main direction: [0.8  0.27 0.54]
one number per point: (200,)
```

Three columns turned out to be one. PCA is used to draw embeddings on a plane, to remove noise and to shorten vectors. Two warnings: bring the features to one scale first, or the one in millimetres will win; and the direction with the largest spread isn't always the most useful for your task.
