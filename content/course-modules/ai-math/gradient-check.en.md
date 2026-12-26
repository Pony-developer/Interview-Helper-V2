A formula for a gradient is easy to get wrong, and the training will still run, only badly. So one compares it with a numerical estimate.

- `mse_gradient(X, y, w)`: the exact formula, `2/n · Xᵀ(Xw − y)`;
- `numeric_gradient(f, w, h)`: for each weight, compute `f` twice, with this weight increased and decreased by `h`, and divide the difference by `2h`. Don't change `w` itself;
- `relative_error(a, b)`: `‖a − b‖ / (‖a‖ + ‖b‖)`. Dividing by the lengths makes the number comparable for small and large gradients. If both are zero, return `0.0`.

For a right formula the relative error is about `1e-7` or less. The checks also try a formula with a forgotten 2.

Notice the price: a numerical gradient computes the loss twice **for every weight**. For a billion weights that's impossible, so the next lecture shows a way to get them all in one pass.

## Expected output

```text
[1. 6.] [ 2. -1.]
(4,) [-4.359  8.564 -2.521 -4.329]
correct formula: True
forgot the 2: 0.333
zeros: 0.0
the error went down: True
```
