A **random variable** is a number that depends on chance: the length of an answer, the time of a request, the loss on a random example. Its **distribution** says which values are possible and how likely each is.

## The mean

The **expectation** is the average weighted by probabilities, what you get per case in the long run:

```text
E[X] = Σ x · P(x)
```

```python
cost = {0.01: 0.90, 0.20: 0.10}          # dollars: probability
mean = sum(x * p for x, p in cost.items())
print("expected cost:", round(mean, 4), "| a thousand answers:", round(1000 * mean, 2))
```

```text
expected cost: 0.029 | a thousand answers: 29.0
```

No single answer costs 2.9 cents, but the bill for a thousand will be close to 29 dollars. Expectations are easy to work with: `E[aX + b] = a·E[X] + b` and `E[X + Y] = E[X] + E[Y]`, even when X and Y are dependent.

## The spread

Two services may both answer in a second on average, one always in a second, the other in 0.1 or in 10. The **variance** is the mean squared distance from the mean, and the **standard deviation** σ is its square root, in the original units:

```text
Var[X] = E[(X − E[X])²]          σ = √Var[X]
```

```python
import numpy as np

steady = np.array([1.0, 1.1, 0.9, 1.0, 1.0])
jumpy = np.array([0.1, 0.1, 0.2, 0.1, 4.5])
for name, x in [("steady", steady), ("jumpy", jumpy)]:
    print(name, "mean", x.mean().round(2), "std", x.std().round(2), "median", np.median(x))
```

```text
steady mean 1.0 std 0.06 median 1.0
jumpy mean 1.0 std 1.75 median 0.1
```

One outlier has moved the mean of the second service far away from what's typical. So for times and prices, look at the **median** and the high **percentiles** too: "p95 = 3 s" means that 95% of the requests are faster than that.

## Averaging reduces noise

For **independent** values the variances add up. Hence the mean of n values has the standard deviation `σ/√n`:

```python
import numpy as np

rng = np.random.default_rng(0)
for n in (1, 4, 100):
    means = rng.normal(size=(20_000, n)).mean(axis=1)
    print("mean of", n, "values: std", means.std().round(2))
```

```text
mean of 1 values: std 1.0
mean of 4 values: std 0.5
mean of 100 values: std 0.1
```

To make the noise 10 times smaller, you need 100 times more data. This one law explains the size of test sets, of training batches and of experiments.

## Two variables

**Covariance** shows whether two quantities change together, and **correlation** is the same on a scale from −1 to 1:

```text
corr(X, Y) = E[(X − x̄)(Y − ȳ)] / (σₓ · σᵧ)
```

Does it look familiar? It's the cosine similarity of two centered vectors.

```python
import numpy as np

words = np.array([100, 250, 400, 800, 1500])
seconds = np.array([1.2, 2.1, 3.9, 6.5, 13.0])
x = np.linspace(-1, 1, 101)
print(np.corrcoef(words, seconds)[0, 1].round(3))
print(abs(np.corrcoef(x, x ** 2)[0, 1].round(3)))
```

```text
0.998
0.0
```

In the second line y is completely determined by x, and yet the correlation is 0: it sees only **linear** relations. And correlation isn't causation. Ice cream sales and drowning grow together because of the summer.
