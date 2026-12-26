Write the Naive Bayes classifier from the lecture.

- `fit(examples)` counts: `priors` is the share of texts with each label, `words` a `Counter` of words for each label, `vocabulary` the set of all words. A word is what `split()` gives;
- `word_probability(word, label)` with smoothing: `(count + 1) / (all words of the label + size of the vocabulary)`;
- `predict(text)` returns the probability of each label. Skip words that aren't in the vocabulary. Add logarithms: `log P(label) + Σ log P(word | label)`.

To turn the sums of logarithms into probabilities, subtract the largest one from all of them, apply `exp`, and divide by the total. Without the subtraction, the last text, with 600 words, would give `0 / 0`.

Look at "unknown words only": with no evidence the answer is just the prior.

## Expected output

```text
{'spam': 0.429, 'ham': 0.571} 15
0.1481 0.0345
free money -> spam {'spam': 0.838, 'ham': 0.162}
project meeting now -> ham {'spam': 0.134, 'ham': 0.866}
win the project -> ham {'spam': 0.237, 'ham': 0.763}
unknown words only -> ham {'spam': 0.429, 'ham': 0.571}
free prize free priz -> spam {'spam': 1.0, 'ham': 0.0}
```
