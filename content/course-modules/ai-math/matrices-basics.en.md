A **matrix** is a rectangular table of numbers. Its shape is written as (rows, columns), and an element as `Aᵢⱼ`: row i, column j.

```python
import numpy as np

A = np.array([[1, 2, 3], [4, 5, 6]])
print(A.shape, A[0, 2], A[1], A[:, 0])
```

```text
(2, 3) 3 [4 5 6] [1 4]
```

## As a table

A dataset is a matrix `X`: a row for each example, a column for each feature. A thousand embeddings of 1536 numbers have the shape (1000, 1536). So one operation on a matrix handles the whole dataset, with no loops in Python.

## As a machine

A matrix also **does** something: it takes a vector and returns another one. That's the product `Ax`. There are two ways to see it.

**By rows:** each element of the result is the dot product of a row and x.

```text
| 1 2 |   | 5 |   | 1·5 + 2·6 |   | 17 |
| 3 4 | · | 6 | = | 3·5 + 4·6 | = | 39 |
```

**By columns:** the result is a mix of the columns, with the weights from x.

```python
import numpy as np

A = np.array([[1, 2], [3, 4]])
x = np.array([5, 6])
print(A @ x)
print(5 * A[:, 0] + 6 * A[:, 1])
```

```text
[17 39]
[17 39]
```

The first view is handy for calculations. The second explains what a matrix can produce at all: only mixes of its columns.

## Matrices move space

Multiply all the points of the plane by a 2×2 matrix, and the plane is stretched, turned or flattened. Straight lines stay straight, and the origin stays in its place. To understand such a matrix, look at its columns: the first is where the arrow (1, 0) goes, the second where (0, 1) goes.

```python
import numpy as np

moves = {
    "stretch": [[2, 0], [0, 1]],
    "turn by 90 degrees": [[0, -1], [1, 0]],
    "flatten onto the x axis": [[1, 0], [0, 0]],
}
for name, M in moves.items():
    print(name, np.array(M) @ np.array([3, 2]))
```

```text
stretch [6 2]
turn by 90 degrees [-2  3]
flatten onto the x axis [3 0]
```

The last one loses information: from (3, 0) you can't find out that the point was (3, 2).

## A layer of a neural network

It's a matrix, a shift and a simple function that bends the result:

```text
y = f(W·x + b)
```

`W` are the weights, `b` the bias. A layer from 768 to 3072 numbers has a matrix of the shape (3072, 768), more than two million weights. When someone says "a model with 7 billion parameters", they mostly mean elements of such matrices.

Without `f` several layers would be useless: a product of matrices is just another matrix. The most common `f` is ReLU, `max(0, x)`, and its smoother relatives.

```python
import numpy as np

W = np.array([[1.0, -1.0], [0.5, 0.5], [-2.0, 1.0]])
b = np.array([0.0, 1.0, 0.0])
x = np.array([2.0, 3.0])
print(W @ x + b)
print(np.maximum(0, W @ x + b))
print("weights:", W.size + b.size)
```

```text
[-1.   3.5 -1. ]
[0.  3.5 0. ]
weights: 9
```
