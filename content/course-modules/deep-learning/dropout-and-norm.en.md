Write three layers that make training stable, and a function that reads the loss curves.

- `Dropout.forward(x, training)`: in training keep the values where `rng.random(x.shape) >= p`, turn the others into zeros and divide the result by `1 − p`. At work return `x` as it is;
- `layer_norm(x, gain, shift)`: each row separately: subtract its mean, divide by `√(variance + eps)`, then multiply by `gain` and add `shift`;
- `BatchNorm.forward(x, training)`: each column. In training use the mean and variance of the batch and update the remembered ones: `new = (1 − momentum) · old + momentum · of the batch`. At work use the remembered ones and don't change anything. (PyTorch remembers the unbiased variance; here take the ordinary `var`.) There's no gain or shift in it here;
- `diagnose(train, valid)`: by the lists of losses, the first suitable answer:
  - `"broken"`: there's `nan` or infinity;
  - `"not learning"`: the last training loss is above 90% of the first one;
  - `"overfitting"`: the last validation loss is more than 10% above the best one;
  - otherwise `"fine"`.

## Expected output

```text
values: [0.0, 1.25] | share of zeros: 0.2 | the mean is kept: True
at work nothing changes: True
[[-1.225, 0.0, 1.225], [-1.225, 0.0, 1.225]]
gain and shift: [-1.225, 5.0, 2.449]
a row doesn't depend on the others: True
each column of a batch: True True
remembered means: True | spreads: True
one example at work: True | nothing is remembered: True
not learning
overfitting
fine
broken
```
