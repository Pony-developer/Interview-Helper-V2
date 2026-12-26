Everything together: write a neural network with one hidden layer, without any machine learning library. It must tell whether a point lies inside a circle. No straight line can separate such points, so a linear model fails.

```text
hidden = tanh(X·W1 + b1)          (n, 16)
q      = σ(hidden·W2 + b2)        (n,), the probability of "inside"
```

- `forward(model, X)` returns `(hidden, q)`;
- `loss(q, y)` is binary cross-entropy, a `float`;
- `backward(model, X, y)` returns the gradients. Go from the end:

```text
dz2 = (q − y) / n                 (n, 1): "predicted minus right"
W2: hiddenᵀ·dz2                   b2: the sum of dz2 over the examples
dz1 = dz2·W2ᵀ · (1 − hidden²)     (n, 16): the last product is elementwise
W1: Xᵀ·dz1                        b1: the sum of dz1 over the examples
```

- `train(model, X, y, rate, steps)`: `steps` steps of Adam on all the data, with the usual β₁ = 0.9, β₂ = 0.999, ε = 1e-8. Return a new model.

Write the functions in this order: the checks first look at the shapes and the initial loss, then compare the gradients with numerical ones, and only then train. If the gradients are wrong, don't go on to the training.

## Expected output

```text
shapes: (400, 16) (400,) | loss before training is about log 2: True
gradients are right: True
loss fell below 0.1: True
accuracy on new points above 95%: True
a straight line, below 70%: True
[0.0, 0.0] inside
[0.9, 0.9] outside
[0.5, -0.3] inside
```
