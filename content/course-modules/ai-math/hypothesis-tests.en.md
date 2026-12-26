The old prompt gives 80% of right answers, the new one 83.5%. Should you switch? Maybe the new one was simply lucky with these questions. A **hypothesis test** checks the explanation "it's only luck".

## The logic

1. Suppose there's **no difference**. This is the **null hypothesis**, H₀.
2. Find how often such a world would give a difference at least as large as yours. This share is the **p-value**.
3. If it's small, below a threshold α chosen in advance (usually 0.05), the explanation "luck" looks poor, and the result is called **statistically significant**.

It's like a proof by contradiction, only with probabilities.

## A test without formulas

If the prompts are equally good, the labels "old" and "new" mean nothing, and the answers can be mixed. So mix them many times, and see what differences appear by themselves:

```python
import numpy as np

rng = np.random.default_rng(0)
old = np.array([1] * 320 + [0] * 80)          # 80% of 400
new = np.array([1] * 334 + [0] * 66)          # 83.5% of 400
observed = new.mean() - old.mean()

everything = np.concatenate([old, new])
differences = []
for _ in range(5000):
    mixed = rng.permutation(everything)
    differences.append(mixed[400:].mean() - mixed[:400].mean())

p = np.mean(np.abs(differences) >= observed - 1e-12)
print(f"observed: {observed:.3f}, p-value: {p:.2f}")
```

```text
observed: 0.035, p-value: 0.24
```

This is a **permutation test**. In more than a fifth of the cases pure chance gives the same difference or a larger one, in either direction. That's no reason to switch yet.

Classical tests (the t-test, the z-test, chi-squared) compute the same thing by a formula. A permutation test is easier to understand and to write, and it needs fewer assumptions.

## What a p-value isn't

- Not the probability that H₀ is true. That's `P(data | H₀)`, not `P(H₀ | data)`.
- Not the size of the effect. With a million examples even a useless 0.1% will be significant. Look at the difference and its interval first.
- `p > 0.05` doesn't prove that there's no difference. Perhaps there's too little data.

## Two kinds of errors

| | No difference in reality | There's a difference |
| --- | --- | --- |
| "Significant" | **type I error**, a false alarm; its probability is α | right |
| "Not significant" | right | **type II error**, a miss |

The probability of noticing a real difference is the **power** of the test. It grows with the number of examples and with the size of the effect. Estimate it **before** the experiment, otherwise you may spend a week on a test that couldn't have shown anything.

## Compare in pairs

If both models answered the **same** questions, compare question by question. Most of them say nothing: both are right or both are wrong. What matters are the questions where the models differ. Hard and easy questions no longer add noise, so the same data gives a much more sensitive test. You'll see it in the practice.

## Many attempts

Try 20 prompts without any real effect, and some will "win" by accident:

```python
for tests in (1, 5, 20, 100):
    print(tests, "tests: a false alarm with probability", round(1 - 0.95 ** tests, 2))
```

```text
1 tests: a false alarm with probability 0.05
5 tests: a false alarm with probability 0.23
20 tests: a false alarm with probability 0.64
100 tests: a false alarm with probability 0.99
```

What to do:

- the **Bonferroni correction**: divide α by the number of tests;
- choose the winner on one set, and measure it on **another** one that you haven't used;
- don't stop the experiment the moment p falls below 0.05: every look at the data is one more attempt.

## Before you announce a victory

1. What exactly did we compare, and was the metric chosen in advance?
2. How large is the difference, and what's its interval?
3. How many variants did we try?
4. Is the difference worth the money and the complexity?
