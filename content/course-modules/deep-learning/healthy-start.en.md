Check a network before training: does the signal reach the last layer, is the initial loss normal, are there dead neurons?

- `init(kind, n_in, n_out, rng)`: `rng.normal(0, spread, (n_in, n_out))`, where the spread is 0 for `"zeros"`, 0.01 for `"small"`, √(1 / n_in) for `"xavier"`, √(2 / n_in) for `"he"`;
- `signal(kind, activation, depth, width, seed)`: one generator; first the input, `rng.normal(size=(200, width))`, then `depth` layers without biases, all `width × width`, with `"relu"` or `"tanh"`. Return the `std` of the outputs of each layer;
- `verdict(spreads)`: `"vanishes"` if the last spread is less than 0.05 of the first, `"explodes"` if it's more than 20 times larger, otherwise `"healthy"`;
- `start_loss(classes)`: the cross-entropy when all the classes are equally likely;
- `twins(W, rng)`: make one training step in which every neuron gets the same gradient from above, and tell whether all the columns of `W` are still equal;
- `dead_share(h)`: the share of neurons that gave 0 for every example.

Look in the output at which initialization goes with which activation.

## Expected output

```text
spreads: {'zeros': 0.0, 'small': 0.01, 'xavier': 0.05, 'he': 0.07}
relu small  -> vanishes
relu xavier -> vanishes
relu he     -> healthy
tanh small  -> vanishes
tanh xavier -> healthy
tanh he     -> healthy
too large: explodes
start of 10 classes: 2.303 | of 50 000 tokens: 10.82
zeros keep the neurons equal: True | random ones don't: True
dead neurons: 0.33
```
