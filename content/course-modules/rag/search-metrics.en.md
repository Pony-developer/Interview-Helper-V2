Write a small set of tools for comparing two searches. `search(question)` returns a list of ids, the best first.

**For one question:**

- `recall(found, relevant, k)`: the share of the relevant ids among the first `k`;
- `reciprocal_rank(found, relevant)`: `1 / place` of the first relevant one, 0 if there isn't one;
- `ndcg(found, relevant, k)`: the sum of `grade / log2(place + 1)` over the first `k`, divided by the same sum for the ideal order (also the first `k`).

**For the whole set**, skip the questions with an empty `relevant`: the search has nothing to find there. Round averages to 3 digits.

- `evaluate(golden, search, k)`: the averages `recall`, `mrr` and `ndcg`;
- `by_kind(golden, search, k)`: the average recall for each kind, in the order the kinds appear;
- `compare(golden, old, new, k)`: the questions whose nDCG has grown and those where it has fallen. Don't count a difference below `1e-9`: it's an error of rounding.

**`luck(better, worse)`** is a sign test. If the searches are equally good, each changed question is a toss of a coin. Return the probability that of `n = better + worse` tosses at least `max(better, worse)` fall on the same side: `2 · Σ C(n, i) / 2ⁿ` for `i` from `max` to `n`, but no more than 1. The smaller the number, the harder it is to explain the difference by chance; usually 0.05 is taken as the limit.

Compare (3, 1), (12, 4) and (30, 10): the ratio is the same, but the confidence isn't.

## Expected output

```text
['a', 'b', 'x'] 1.0 1.0 1.0
['b', 'a', 'x'] 1.0 1.0 0.86
['x', 'y', 'b', 'a'] 0.0 0.33 0.19
['x', 'y'] 0.0 0.0 0.0
[] 0.0 0.0 0.0
vectors {'recall': 0.778, 'mrr': 0.722, 'ndcg': 0.69}
hybrid {'recall': 1.0, 'mrr': 1.0, 'ndcg': 0.977}
by kinds: {'meaning': 1.0, 'codes': 0.5, 'words': 0.833} {'meaning': 1.0, 'codes': 1.0, 'words': 1.0}
better: ['E-4071', 'LMP-22', 'warranty'] | worse: ['refund']
(3, 1) by chance: 0.625
(12, 4) by chance: 0.077
(30, 10) by chance: 0.002
(5, 5) by chance: 1.000
(0, 0) by chance: 1.000
```
