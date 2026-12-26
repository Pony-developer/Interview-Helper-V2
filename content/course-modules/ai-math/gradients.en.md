The loss of a model depends on millions of weights, not on one x. The idea stays the same: ask about each weight separately.

## Partial derivatives

A **partial derivative** `∂f/∂x` is an ordinary derivative by x, while all the other variables are held still, like constants:

```text
f(x, y) = x² + 3xy          ∂f/∂x = 2x + 3y          ∂f/∂y = 3x
```

All of them together make a vector, the **gradient**:

```text
∇f = ( ∂f/∂x, ∂f/∂y )          ∇f(2, −1) = (1, 6)
```

The gradient has the same shape as the weights: one number for each. It says: "if you increase this weight a little, the loss changes this many times as much".

## The steepest way

The gradient points where the function grows **fastest**, and its length says how steep it is there. To go down, step the opposite way. Compare steps of the same length in different directions:

```python
import numpy as np

def f(v):
    x, y = v
    return x ** 2 + 3 * y ** 2

v = np.array([2.0, 1.0])
gradient = np.array([2 * v[0], 6 * v[1]])
unit = gradient / np.linalg.norm(gradient)

for name, direction in [("along the gradient", unit), ("against it", -unit), ("across it", np.array([-unit[1], unit[0]]))]:
    print(name, round(f(v + 0.01 * direction) - f(v), 4))
```

```text
along the gradient 0.0723
against it -0.0719
across it 0.0002
```

Across the gradient nearly nothing changes: that's the direction of a contour line on a map, on which the height is constant.

Why the dot product again? For a small step d the change is `f(v + d) − f(v) ≈ ∇f · d`, and a dot product is the largest when the directions agree.

## The gradient of a linear model

The most useful example. Predictions are `Xw`, and the loss is the mean squared error:

```text
L(w)  = 1/n · ‖Xw − y‖²
∇L(w) = 2/n · Xᵀ(Xw − y)
```

Read the formula: take the errors of all the examples, `Xw − y`, and for each feature compute the dot product of its column with the errors. If a feature is large where the error is large, its weight is to blame, and it has to change.

Check the shapes: `X` is (n, d), the errors are (n,), so `Xᵀ·errors` is (d,), the same as `w`.

```python
import numpy as np

X = np.array([[1.0, 2.0], [1.0, 3.0], [1.0, 5.0]])
y = np.array([5.0, 7.0, 11.0])              # y = 1 + 2x
w = np.zeros(2)

errors = X @ w - y
print("errors:", errors)
print("gradient:", (2 / len(y) * X.T @ errors).round(2))
print("at the minimum:", (2 / len(y) * X.T @ (X @ np.array([1.0, 2.0]) - y)).round(2))
```

```text
errors: [ -5.  -7. -11.]
gradient: [-15.33 -57.33]
at the minimum: [0. 0.]
```

Both components are negative, so both weights must grow. At the minimum the gradient is zero.

## Two more names

- The **Jacobian** is a matrix of derivatives for a function that returns a vector: a row for each output, a column for each input.
- The **Hessian** is a matrix of second derivatives. It describes the curvature: whether the point is a valley, a hill or a saddle.

You'll rarely compute them, but these words appear in papers. A **saddle**, where the slope is zero but some directions still go down, is typical of functions with many variables.
