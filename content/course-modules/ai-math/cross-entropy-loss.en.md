Write the loss function with which language models are trained, and its gradient. `logits` has a row for each example, and `targets` holds the numbers of the right classes.

- `log_softmax(logits)`: subtract the largest logit of the row, then `log Σ exp` of what's left. Computing `np.log(softmax)` directly would give `-inf` for `[1000, 0]`;
- `cross_entropy(logits, targets)`: the mean of `−log p(right class)`, as a `float`. `matrix[np.arange(n), targets]` takes one element from each row;
- `perplexity(logits, targets)`: the exponent of the loss;
- `loss_gradient(logits, targets)`: `(softmax − one-hot) / n`, that is, the probabilities with 1 subtracted for the right class, divided by the number of examples.

Look at the row for the untrained model: a loss of 10.82 and a perplexity equal to the size of the vocabulary.

## Expected output

```text
[[0.665 0.245 0.09 ]
 [0.333 0.333 0.333]
 [0.007 0.987 0.007]]
loss: 2.1732 perplexity: 8.7864
huge logits: [[    0. -1000.]]
untrained: 10.82 50000
[[-0.112  0.082  0.03 ]
 [ 0.111  0.111 -0.222]
 [-0.331  0.329  0.002]]
agrees with a numerical check: True
```
