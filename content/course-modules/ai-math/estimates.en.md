Your assistant answered 170 of 200 test questions correctly. Is its accuracy 85%? Of **these** questions, yes. But you care about the thousands of questions users will ask, and 200 are only a sample.

- The **population** is everything you want to know about; the **sample** is what you've measured.
- The true value (`p`, `μ`) is a fixed number you can't see. An **estimate** (`p̂`, `x̄`) is computed from the sample, and it would be slightly different with another one.

## The standard error

How much does an estimate jump from sample to sample? The previous module gave the answer, `σ/√n`. For a share, such as accuracy, it looks like this:

```text
SE = √( p̂·(1 − p̂) / n )
```

## Confidence interval

By the central limit theorem the estimate is nearly normal, and a normal value lies within 1.96 sigmas of its center in 95% of cases:

```text
95% interval = p̂ ± 1.96 · SE
```

```python
import math

def interval(right, n):
    p = right / n
    margin = 1.96 * math.sqrt(p * (1 - p) / n)
    return f"{p:.0%} +- {100 * margin:.1f} points"

for right, n in [(17, 20), (170, 200), (1700, 2000), (17_000, 20_000)]:
    print(n, "questions:", interval(right, n))
```

```text
20 questions: 85% +- 15.6 points
200 questions: 85% +- 4.9 points
2000 questions: 85% +- 1.6 points
20000 questions: 85% +- 0.5 points
```

On 20 questions "85%" means "somewhere between 70 and 100". So always report an accuracy with the number of examples.

## What the 95% is about

The true accuracy doesn't jump, the intervals do. If you repeat the experiment many times, about 95% of the intervals will contain the true value:

```python
import numpy as np

rng = np.random.default_rng(0)
truth, n = 0.85, 200
p = rng.binomial(n, truth, size=10_000) / n
margin = 1.96 * np.sqrt(p * (1 - p) / n)
print("intervals with the truth inside:", np.mean((p - margin < truth) & (truth < p + margin)).round(2))
```

```text
intervals with the truth inside: 0.94
```

It's a little less than 95%, since the formula is approximate. For a small sample, or a share near 0 or 1, use a better one, such as the Wilson interval.

## Bootstrap

And what if you need an interval for a median, for p95 or for a metric without any formula? Pretend that your sample **is** the population, and draw new samples from it, **with replacement**, so that some values repeat and others are missing:

```python
import numpy as np

rng = np.random.default_rng(0)
seconds = np.array([0.8, 0.9, 1.0, 1.1, 1.1, 1.2, 1.4, 1.6, 2.5, 7.0])

print("one new sample:", np.sort(rng.choice(seconds, size=10)))
medians = [np.median(rng.choice(seconds, size=10)) for _ in range(5000)]
low, high = np.percentile(medians, [2.5, 97.5])
print("median:", np.median(seconds).round(2), "interval:", low.round(2), "-", high.round(2))
```

```text
one new sample: [0.8 0.8 0.8 0.9 1.  1.1 1.2 1.4 2.5 2.5]
median: 1.15 interval: 1.0 - 1.85
```

The spread of the medians shows how uncertain the median is. The bootstrap works for almost any statistic and needs only a loop. It's weak for very small samples and for extremes such as the maximum.

## What no formula will fix

An interval speaks only about **random** error. If the sample is **biased**, for example made only of polite questions or of ones the model saw in training, then a million such examples will give a very narrow interval around a wrong number. First ask where the data came from, and only then compute.

A small detail in code: the variance of a sample is divided by `n − 1`, not `n`, because distances are measured from the sample's own mean, which is always a bit too close. In NumPy it's `x.std(ddof=1)`.
