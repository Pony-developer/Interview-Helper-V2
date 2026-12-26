A small model answers first, and an unsure answer goes to the big one. Find the threshold with which the quality is sufficient and the money spent is the least, and check it on new cases.

`cases` is a dictionary of numpy arrays of the same length: `sure` (how sure the small model is, from 0 to 1), `small` and `big` (`True` if the answer of the respective model is right), `risky` (`True` for topics that always go to the big one).

The prices: `SMALL` and `BIG` for a question. The small one is asked about everything except the risky ones; the big one is asked about the risky ones and about those where `sure < threshold`. So an unsure question is paid for twice.

`up(cases, threshold)`: an array of `bool`: which questions the big model answers.

`evaluate(cases, threshold)`: a dictionary: `quality` (the share of right answers, 3 decimal places), `cost` (the average price of a question, 3), `up` (the share of those which went to the big one, 2).

`choose(cases, need)`: go through the thresholds `0.00, 0.01, …, 1.01` (the last one sends everything upwards) and return the one with the lowest cost among those where the quality is at least `need`; if equal, the smaller threshold. None suits: `None`. Compare unrounded numbers.

`advise(cases, need)`: compare three ways: only the small model (including the risky questions), only the big one (at the price of `BIG`), the cascade with the chosen threshold. Return the name of the cheapest one with sufficient quality: `small`, `big`, `cascade`, or `None`.

`breakeven(cases)`: the smallest share of questions that go to the big model with which the cascade is no cheaper than the big one alone, if there are no risky questions: from `SMALL + share * BIG = BIG`, 3 decimal places.

`worst(cases, threshold, times=200, seed=0)`: how low the quality may be by chance: `rng = np.random.default_rng(seed)`, `times` times take `len` random indexes with repetition (`rng.integers(0, n, n)`), count the quality of the cascade, and return the 5th percentile (`np.percentile(…, 5)`), 3 decimal places.

## Expected output

```text
goes up: [False, True, True, False] [False, True, True, True]
tiny: {'quality': 1.0, 'cost': 1.2, 'up': 0.5} {'quality': 0.75, 'cost': 0.75, 'up': 0.25} {'quality': 0.75, 'cost': 2.1, 'up': 1.0}
threshold 0: {'quality': 0.74, 'cost': 0.517, 'up': 0.08}
threshold 0.5: {'quality': 0.947, 'cost': 1.045, 'up': 0.38}
threshold 0.6: {'quality': 0.965, 'cost': 1.273, 'up': 0.5}
threshold 0.7: {'quality': 0.968, 'cost': 1.591, 'up': 0.68}
threshold 1.01: {'quality': 0.943, 'cost': 2.167, 'up': 1.0}
chosen: 0.42
on new cases: {'quality': 0.908, 'cost': 0.9, 'up': 0.3} | it may be as low as 0.882
with a reserve: 0.46 {'quality': 0.925, 'cost': 0.975, 'up': 0.34}
the impossible: None
advice: {0.6: 'small', 0.85: 'cascade', 0.9: 'cascade', 0.99: None}
a boastful model: 0.73 {'quality': 0.827, 'cost': 1.306, 'up': 0.53} big
more expensive from the share: 0.778
```
