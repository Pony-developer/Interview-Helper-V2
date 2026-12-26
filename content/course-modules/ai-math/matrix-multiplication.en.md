The product `AB` answers the question: what happens if we apply B first, and then A? The answer is again one matrix.

```text
(AB)ᵢⱼ = Σₖ Aᵢₖ Bₖⱼ        row i of A  ·  column j of B
```

```python
import numpy as np

A = np.array([[1, 2], [3, 4]])
B = np.array([[0, 1], [1, 0]])
x = np.array([5, 6])
print(A @ B)
print(A @ (B @ x), (A @ B) @ x)
```

```text
[[2 1]
 [4 3]]
[16 38] [16 38]
```

## Watch the shapes

```text
(n, m) @ (m, k) → (n, k)
```

The inner sizes must be equal, and they disappear. This one rule catches most mistakes, so write the shapes in comments:

```python
import numpy as np

X = np.ones((32, 768))        # 32 texts, 768 numbers each
W = np.ones((768, 10))        # from 768 features to 10 classes
print((X @ W).shape)
try:
    W @ X
except ValueError as error:
    print("ValueError:", str(error)[:60])
```

```text
(32, 10)
ValueError: matmul: Input operand 1 has a mismatch in its core dimension
```

One multiplication has run the layer for the **whole batch** of 32 texts. A graphics card does thousands of such multiplications at the same time, and that's why models run on it.

## The rules

| Holds | Doesn't |
| --- | --- |
| `(AB)C = A(BC)` | `AB = BA` |
| `A(B + C) = AB + AC` | |
| `(AB)ᵀ = BᵀAᵀ` | |

The order matters: to turn and then stretch isn't the same as to stretch and then turn.

The first rule saves work. `(AB)x` multiplies two large matrices, while `A(Bx)` only makes two cheap products with a vector:

```python
def operations(n, m, k):
    """Multiplications in (n, m) @ (m, k)."""
    return n * m * k

n = 1000
print("(AB)x:", operations(n, n, n) + operations(n, n, 1))
print("A(Bx):", operations(n, n, 1) + operations(n, n, 1))
```

```text
(AB)x: 1001000000
A(Bx): 2000000
```

The result is the same, and the work five hundred times less.

## Transpose

`Aᵀ` swaps rows and columns: `(n, m)` becomes `(m, n)`. The dot product can be written as `aᵀb`, and papers do it all the time. For a matrix `X` of embeddings, `X·Xᵀ` holds the dot products of **all pairs** at once:

```python
import numpy as np

X = np.array([[1.0, 0.0], [0.6, 0.8], [0.0, 1.0]])       # three unit vectors
print((X @ X.T).round(2))
```

```text
[[1.  0.6 0. ]
 [0.6 1.  0.8]
 [0.  0.8 1. ]]
```

The table is symmetric, with ones on the diagonal: each vector is most similar to itself.

## The identity matrix

`I` has ones on the diagonal and zeros elsewhere. It's the number 1 of matrices: `AI = IA = A`, "do nothing". In NumPy it's `np.eye(3)`.

## Not the same as `*`

In NumPy `A * B` multiplies element by element (the Hadamard product, written `A ⊙ B`). With square matrices both run without an error, so if a result looks strange, check which one you wrote.
