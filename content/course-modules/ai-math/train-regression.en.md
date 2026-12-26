Train a linear regression with gradient descent on data where the features have different scales.

- `standardize(X)`: return `(Z, mean, std)`, where each column of `Z = (X − mean) / std`;
- `train(X, y, rate, steps)`: start from zeros. At each step compute `errors = Xw + b − y`, remember the loss `mean(errors²)` as a `float`, and then make a step for both parameters: the gradient by `w` is `2/n · Xᵀ·errors`, by `b` it's `2 · mean(errors)`;
- `to_original(w, b, mean, std)`: the model has learned on `Z`, and people need the price of one square metre. Substitute `z = (x − mean)/std` into `w·z + b` and find the slopes and the bias for the original `x`.

The checks compare your weights with the exact solution of the normal equations, and then run the same training without scaling.

## Expected output

```text
scaled: True True
loss: first 27456 last 25.3 | always falls: True
price = 21.7 + 1.99 * area + -0.52 * age
same as the exact solution: True
without scaling: diverged
```
