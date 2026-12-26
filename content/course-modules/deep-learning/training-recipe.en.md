Write the training recipe that's behind most language models: AdamW, warmup with a cosine, clipping and accumulation of gradients.

- `lr_at(step, warmup, total, peak, floor)`: the steps are counted from 0. While `step < warmup`, it's `peak · (step + 1) / warmup`. Then half a cosine: at step `warmup` it's `peak`, at step `total` it's `floor`, and after that always `floor`;
- `clip(grads, limit)`: the common length of all the arrays, `√Σ g²`. If it's above the limit, shrink all the arrays by the same factor **in place** (`g *= …`). Return the length before that;
- `AdamW.step(grads, lr)`: for each parameter `m = β₁m + (1 − β₁)g`, `v = β₂v + (1 − β₂)g²`, the corrected `m̂ = m / (1 − β₁ᵗ)`, `v̂ = v / (1 − β₂ᵗ)` with the number of the step `t` from 1, and `p −= lr · (m̂ / (√v̂ + eps) + decay · p)`. The decay is only for parameters with two or more axes. Change the arrays in place;
- `accumulate(gradient, X, y, size)`: cut the batch into pieces of `size` examples and put the gradient of the whole batch together out of them. `gradient` returns the **mean** over a piece, and the last one may be shorter.

## Expected output

```text
rate: [0.25, 0.5, 1.0, 1.0, 0.868, 0.55, 0.109, 0.1, 0.1]
norm: 5.0 -> [[[0.6, 0.0]], [0.8]]
small ones aren't touched: 1.0 [[[0.6, 0.0]], [0.8]]
the first step is about lr for any gradient: [[1.988, -2.008]]
the bias isn't decayed: [2.0]
three steps: [[1.964, -1.9994]] [1.984]
small batches give the gradient of the large one: True
the schedule is better than a constant rate: True
```
