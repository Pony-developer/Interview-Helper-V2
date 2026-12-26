Write three optimizers with the same method, `step(w, g)`: it takes the weights and the gradient and returns new weights. The formulas are in the comments of the classes.

- `SGD`: one step against the gradient;
- `Momentum`: `v` is remembered between the calls;
- `Adam`: remember `m`, `v` and the number of the step `t`, which is 1 at the first call. Correct `m` and `v` by dividing them by `1 − βᵗ`, but keep the uncorrected ones for the next step.

Don't change the array `w` in place: return a new one.

The checks go down a narrow valley, 100 times steeper in one direction than in the other. In the first step Adam moves both weights by the same distance, although the gradients are 10 and 100.

Don't draw a conclusion about which optimizer is better: that depends on the function and on the rate.

## Expected output

```text
sgd      [9.9 0. ] [9.801 0.   ]
momentum [9.9 0. ] [ 9.711 -0.9  ]
adam     [9.9 0.9] [9.8    0.8004]
sgd: loss after 100 steps 6.6990
momentum: loss after 100 steps 0.0004
adam: loss after 100 steps 0.0018
a new optimizer starts from zero: True
```
