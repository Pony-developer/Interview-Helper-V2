Train word vectors as word2vec did: from plain sentences, without any labelling.

- `pairs(ids, window)`: all pairs (word, neighbour) at a distance of up to `window`;
- `step(E, C, word, neighbour, others, lr)`: one step of negative sampling. `E` holds the vectors of words, `C` those of contexts. The real neighbour should have `σ(e · c)` close to 1, the random others close to 0:

```text
loss = −ln σ(e · c_neighbour) − Σ ln σ(−e · c_other)
```

It's logistic regression, so the gradient by `e · c` is `chance − truth`. Compute all the gradients first and only then change `E` and `C` in place. The others may repeat, and then both must count: look at `np.subtract.at`. Return the loss before the step;

- `train(…)`: the vocabulary is the sorted words. One generator with the given seed: first `E = rng.normal(0, 0.1, (words, size))`, then `C` in the same way. In each epoch go over all the sentences and pairs in order, for each pair take `rng.integers(0, words, negatives)` as the others;
- `nearest(word, vocabulary, E, n)`: the nearest words by the cosine, without the word itself.

The program never sees that a cat and a dog are animals. See whether it guesses.

## Expected output

```text
[(7, 8), (8, 7), (8, 9), (9, 8)]
34
the loss falls as the gradient promises: True
changed words: [2] | changed contexts: [1, 3, 5]
words: 19 | table: (19, 8)
nearest to cat: True
nearest to bus: True
```
