A few distributions describe most of what you'll see. Knowing them saves you from inventing formulas and warns you when an assumption is wrong.

| Distribution | Describes | Example |
| --- | --- | --- |
| **Bernoulli**(p) | one yes or no | is the answer right |
| **Binomial**(n, p) | the number of successes in n tries | right answers in a test of 100 questions |
| **Categorical** | one of several options | the next token |
| **Uniform** | everything equally likely | a random number from 0 to 1 |
| **Normal**(μ, σ) | the sum of many small effects | noise, initial weights |
| **Exponential**, log-normal | waiting times, sizes, with a long tail | the time of a request, the length of a text |

## Discrete and continuous

For a discrete variable one can ask `P(X = 3)`. For a continuous one any exact value has the probability 0, and we ask about a range. It's described by a **density** p(x), and the probability is the **area** under its curve. A density may be greater than 1, an area may not.

## The normal distribution

The famous bell. It has two parameters, the mean μ and the standard deviation σ:

```text
p(x) = 1/(σ√(2π)) · exp( −(x − μ)² / (2σ²) )
```

Read it: the density falls quickly with the **squared** distance from the mean. This square is the reason why the mean squared error is so common: minimizing it means assuming normal noise.

```python
import numpy as np

rng = np.random.default_rng(0)
x = rng.normal(loc=100, scale=15, size=1_000_000)
for k in (1, 2, 3):
    print(f"within {k} sigma: {np.mean(np.abs(x - 100) < k * 15):.1%}")
```

```text
within 1 sigma: 68.2%
within 2 sigma: 95.4%
within 3 sigma: 99.7%
```

Remember these three numbers: 68, 95, 99.7. To compare different quantities, convert them to **z-scores**, `z = (x − μ)/σ`: how many sigmas from the mean. The same operation, called **standardization**, prepares features for a model.

## Why the bell is everywhere

The **central limit theorem**: the mean of many independent values is distributed almost normally, whatever the distribution of the values themselves (if its variance is finite).

```python
import numpy as np

rng = np.random.default_rng(1)

def skewness(x):
    """0 for a symmetric distribution."""
    z = (x - x.mean()) / x.std()
    return (z ** 3).mean()

for n in (1, 10, 100):
    means = rng.exponential(size=(50_000, n)).mean(axis=1)
    inside = np.mean(np.abs(means - means.mean()) < 2 * means.std())
    print(f"mean of {n}: skewness {skewness(means):.2f}, within 2 sigma {inside:.1%}")
```

```text
mean of 1: skewness 1.98, within 2 sigma 95.0%
mean of 10: skewness 0.64, within 2 sigma 95.9%
mean of 100: skewness 0.20, within 2 sigma 95.4%
```

The exponential distribution isn't a bell at all, but the means of 100 values already look like one.

## When it isn't normal

Incomes, the popularity of words, the size of files and the time of requests have **heavy tails**: rare values that are a hundred times larger than usual. The rule of three sigmas fails there, and one observation can change the mean. Draw the histogram first; look at the median and the percentiles; a logarithm often turns such data into a bell.

## The binomial distribution in one example

Your model answers 85% of questions correctly. How many right answers out of 100 are normal?

```python
import math

def binomial(k, n, p):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)

print("exactly 85:", round(binomial(85, 100, 0.85), 3))
print("from 78 to 92:", round(sum(binomial(k, 100, 0.85) for k in range(78, 93)), 3))
print("sigma:", round(math.sqrt(100 * 0.85 * 0.15), 2))
```

```text
exactly 85: 0.111
from 78 to 92: 0.966
sigma: 3.57
```

So on a test of 100 questions the same model may easily get 80 or 90. A difference of three questions between two models says nothing yet. The module on statistics returns to this.
