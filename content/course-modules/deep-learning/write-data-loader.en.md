Write everything around the network: how data gets into it and how its quality is counted.

- `DataLoader`: `len(loader)` is the number of batches (with `drop_last` an incomplete last one is thrown out). A pass yields `collate(rows of the batch)`. With `shuffle` each new pass has a new order, `self.rng.permutation(n)`, from the generator created in `__init__`;
- `pad(rows)`: from pairs (list of tokens, label) make three arrays: tokens filled with zeros on the right up to the longest in the batch, a mask of ones and zeros, labels;
- `masked_mean(values, mask)`: the mean of each row only over real tokens;
- `evaluate(model, batches)`: the share of right answers over **all** the examples. A mean of the shares would give 0.5 in the example, though four of five are right;
- `early_stop(losses, patience)`: the number of the best epoch and of the one after which we stop, counting from 1. We stop when there has been no improvement for `patience` epochs in a row. In the example the loss of 0.3 at the end won't be seen.

## Expected output

```text
batches: 3 [[0, 1, 0, 1], [0, 1, 0, 1], [0, 1]]
drop_last: 2 [4, 4]
each epoch has a new order: True | nothing is lost: True
the same seed, the same order: True
[[5, 6, 7], [8, 0, 0]] [[1, 1, 1], [1, 0, 0]] [1, 0]
shapes: [(4, 4), (4, 4), (2, 2)]
only real tokens: [2.0, 10.0]
four right of five: 0.8
best epoch, stopped after: (3, 6) (3, 3)
```
