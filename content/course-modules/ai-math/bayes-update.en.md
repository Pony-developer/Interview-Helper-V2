A test finds 95% of ill people (its **sensitivity**) and wrongly alarms 5% of healthy ones (the **false positive rate**). The result is positive. How worried should one be?

- `posterior(prior, sensitivity, false_positive_rate)` returns `P(ill | positive)`;
- `update(prior, sensitivity, false_positive_rate, results)` goes through several independent results. After a positive one use `posterior`. For a negative one the same formula works with other likelihoods: an ill person gets a negative result with probability `1 − sensitivity`, a healthy one with `1 − false_positive_rate`;
- `flagged(total, share, sensitivity, false_positive_rate)` counts texts, as in the lecture: how many AI texts were flagged, how many human ones, and which share of all flagged texts is really by AI, in per cent. Round all three with `round`.

Before you run it, guess the first number.

## Expected output

```text
rare disease: 0.161
common one: 0.95
useless test: 0.3
two positives: 0.785
three positives: 0.986
positive, negative: 0.01
no results: 0.01
2% of texts by AI: (180, 490, 27)
30% of texts by AI: (2700, 350, 89)
```
