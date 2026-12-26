A system of linear equations is one equation with a matrix:

```text
2a + 1b = 8          | 2  1 |   | a |   | 8 |
1a + 3b = 9          | 1  3 | · | b | = | 9 |        A·x = b
```

By columns, the question is: which mix of the columns of A gives b?

```python
import numpy as np

A = np.array([[2.0, 1.0], [1.0, 3.0]])
b = np.array([8.0, 9.0])
x = np.linalg.solve(A, b)
print(x, A @ x)
```

```text
[3. 2.] [8. 9.]
```

## The inverse

`A⁻¹` undoes what A does: `A⁻¹A = I`, so `x = A⁻¹b`. It's convenient in formulas, but in code prefer `solve`: it's faster and more accurate.

Not every matrix can be undone. If the columns are **linearly dependent**, so that one is a mix of the others, the matrix flattens space, and different x give the same b:

```python
import numpy as np

A = np.array([[1.0, 2.0], [2.0, 4.0]])       # the second column is twice the first
print("rank:", np.linalg.matrix_rank(A), "determinant:", np.linalg.det(A))
print(A @ np.array([2.0, 0.0]), A @ np.array([0.0, 1.0]))
try:
    np.linalg.solve(A, np.array([1.0, 1.0]))
except np.linalg.LinAlgError as error:
    print("LinAlgError:", error)
```

```text
rank: 1 determinant: 0.0
[2. 4.] [2. 4.]
```

- The **rank** is the number of independent columns: how many dimensions remain after the matrix.
- The **determinant** says how many times it changes areas and volumes. Zero means "flattened, no inverse".

In data the same happens when one feature repeats another, such as a price in dollars and in cents. The model can't tell how to split the weight between them.

## More equations than unknowns

A thousand flats and three weights give a thousand equations with three unknowns. An exact solution doesn't exist, because reality is noisy. So we look for the weights with the **smallest squared error**:

```text
minimize ‖A·w − y‖²        →        AᵀA·w = Aᵀy
```

The equations on the right are called **normal**. There's geometry behind them. All possible predictions `A·w` form a plane, and y lies outside it. The nearest point of the plane is where the error is **perpendicular** to it, that is `Aᵀ(y − A·w) = 0`.

```python
import numpy as np

hours = np.array([1.0, 2.0, 3.0, 4.0])
score = np.array([52.0, 61.0, 67.0, 80.0])
A = np.column_stack([np.ones(4), hours])        # a column of ones for the bias

w = np.linalg.solve(A.T @ A, A.T @ score)
print("score =", w[0].round(2), "+", w[1].round(2), "* hours")
print("errors:", (score - A @ w).round(2))
```

```text
score = 42.5 + 9.0 * hours
errors: [ 0.5  0.5 -2.5  1.5]
```

That's **linear regression**, the first model of machine learning, found without any training loop.

## Ridge

If features almost repeat each other, `AᵀA` is hard to invert, and the weights become huge and unstable. The remedy is to add a little to the diagonal: `(AᵀA + λI)·w = Aᵀy`. It's the same as a penalty for large weights, `+ λ‖w‖²`, and it's called **ridge regression** or L2 regularization.
