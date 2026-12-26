Write a network that computes answers: the forward pass of an MLP on NumPy.

- `relu(z)` and `softmax(z)` (along the last axis). `np.exp(1000)` is infinity, so subtract the maximum first;
- `init(sizes, rng)`: a list of pairs `(W, b)`. The weights are `rng.normal(0, √(2 / n_in), (n_in, n_out))`, the biases are zeros;
- `forward(layers, x)`: a list of everything on the way: the input itself, the output of each layer after ReLU, and at the end the logits **without** ReLU. You'll need the intermediate results for training;
- `predict(layers, x)`: the chances of the classes;
- `count_parameters(sizes)`: how many numbers there are in the weights and biases.

## Expected output

```text
[0.0, 0.0, 3.0]
[[0.5, 0.5], [1.0, 0.0]]
[[1.0, 2.0], [-1.0, 0.0]]
[[5.0, 0.0], [0.0, 2.0]]
[[5.5], [-5.5]]
parameters: 2410 109386
shapes: [((64, 32), (32,)), ((32, 10), (10,))]
spread of the weights: True | biases are zeros: True
logits: (200, 10) | some are negative: True
one row gives the same as in the batch: True
chances add up to 1: True | the winner is the same: True
```
