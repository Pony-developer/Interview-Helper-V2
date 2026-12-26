Train an attention layer from scratch, without PyTorch: forward, backward, Adam. The task is one that can't be solved without attention:

```text
c=7, a=2, f=9; a?   →   2
```

The model gets a list of pairs "letter = digit" and one letter, and must say its digit. The letters and digits are new each time, so there's nothing to learn by heart. It must learn the action itself: **find the needed letter and read what's next to it**. Language models do the same when they answer by a document in the prompt.

- `forward(…)`: the vector of a pair is the sum of the vectors of the letter and the digit. The query comes from the letter that is asked about, the keys and values from the pairs. After that ordinary attention with one query and a linear layer into 10 logits. With `blind=True` all the weights are equal (this shows what the model is worth without attention);
- `loss_and_gradients(…)`: cross-entropy and the gradients by all six matrices. Go from the end:
  - logits: `(p − y) / n`, as in module 2;
  - the answer `out` is the sum of values with the weights, so the gradient goes both to `v` and to the weights;
  - softmax: `g_scores = w · (g_w − Σ w · g_w)`, then divide by √size;
  - the scores are products of the query and keys, so the gradient goes to both `q` and `k`;
  - the table `L` is used twice: for the pairs and for the question. Repeated rows have to be added up: `np.add.at`;
- `train(…)`: one generator, first `init`, then a new batch before each step, the steps are Adam;
- `evaluate(…)`: the share of right answers and the mean weight that attention gives to the right pair.

First get the line `gradients: True True` and only then look at the training. At the end the model is checked on lists of 8 pairs, though it learned only on 5.

## Expected output

```text
letters [3, 2, 1, 8, 6]
digits [6, 5, 2, 3, 7]
question 1
answer 2
loss at the start is about ln 10: True | weights: (4, 5) True
gradients: True True
steps: 1200 | the loss fell: True
accuracy above 0.97: True | attention on the right pair above 0.9: True
without attention (equal weights) below 0.5: True
8 pairs, which it never saw, above 0.9: True
```
