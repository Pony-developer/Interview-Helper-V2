**Vectorized** code says what to do with a whole array, and the loop runs inside NumPy, in compiled code. It's shorter, and on large data it's tens of times faster.

```python
import numpy as np

celsius = np.array([18.0, 21.5, 30.0])
print(celsius * 9 / 5 + 32)
print(np.sqrt(celsius).round(2), np.maximum(celsius, 20))
```

```text
[64.4 70.7 86. ]
[4.24 4.64 5.48] [20.  21.5 30. ]
```

## Along an axis

`sum`, `mean`, `min`, `max`, `std` work on the whole array or along one axis. `axis=0` goes down the rows and gives a result for each **column**; `axis=1` gives a result for each **row**.

```python
import numpy as np

sales = np.array([[5, 1, 3], [2, 4, 6]])         # shops × days
print("all:", sales.sum(), "| per day:", sales.sum(axis=0), "| per shop:", sales.sum(axis=1))
print("best day of each shop:", sales.argmax(axis=1))
print("share of the shop's total:")
print((sales / sales.sum(axis=1, keepdims=True)).round(2))
```

```text
all: 21 | per day: [7 5 9] | per shop: [ 9 12]
best day of each shop: [0 2]
share of the shop's total:
[[0.56 0.11 0.33]
 [0.17 0.33 0.5 ]]
```

The last line divides a `(2, 3)` array by a `(2, 1)` one: the smaller is stretched to the larger. This is **broadcasting**; the Math for AI course explains it in detail.

## An `if` for an array

```python
import numpy as np

score = np.array([35, 72, 90, 51])
print(np.where(score >= 60, "pass", "fail"))
print(np.select([score >= 85, score >= 60], ["A", "B"], default="C"))
print(np.clip(score, 40, 80))
print(np.array(["low", "middle", "high"])[np.digitize(score, [50, 80])])
```

```text
['fail' 'pass' 'pass' 'fail']
['C' 'B' 'A' 'C']
[40 72 80 51]
['low' 'middle' 'high' 'middle']
```

- `np.where(condition, yes, no)` chooses between two;
- `np.select` checks several conditions in order;
- `np.clip` cuts values to a range;
- `np.digitize` gives the number of the interval, and an array of names turns numbers into words.

The last trick, an array indexed by an array of numbers, replaces a dictionary and a loop.

## Finding and counting

```python
import numpy as np

city = np.array(["Kyiv", "Lviv", "Kyiv", "Odesa", "Kyiv"])
names, counts = np.unique(city, return_counts=True)
order = np.argsort(-counts, kind="stable")
print(names[order], counts[order])
print(np.isin(city, ["Lviv", "Odesa"]), np.flatnonzero(city == "Kyiv"))
```

```text
['Kyiv' 'Lviv' 'Odesa'] [3 1 1]
[False  True False  True False] [0 2 4]
```

## How much faster

```python
import time
import numpy as np

x = np.random.default_rng(0).normal(size=300_000)
values = x.tolist()

start = time.perf_counter()
a = sum(v * v for v in values)
loop = time.perf_counter() - start

start = time.perf_counter()
b = (x ** 2).sum()
vector = time.perf_counter() - start
print("same result:", np.isclose(a, b), "| at least 5 times faster:", loop > 5 * vector)
```

```text
same result: True | at least 5 times faster: True
```

The loop is slow because of Python's work at every step: take an object, check its type, create a new object. If you loop over an array element by element, it's even slower than over a list.

## When a loop is fine

- there are a few hundred elements;
- each step depends on the previous one, and there's no ready function for it;
- the time goes into something else, such as a network request.

And don't pay with memory: `x[:, None] - y[None, :]` for two arrays of 100,000 creates 10 billion numbers. Process such things in parts.

## Random numbers

```python
import numpy as np

rng = np.random.default_rng(42)
print(rng.integers(1, 7, size=5), rng.permutation(5))
print(np.random.default_rng(42).integers(1, 7, size=5))
```

```text
[1 5 4 3 3] [0 3 4 1 2]
[1 5 4 3 3]
```

The same **seed** gives the same numbers. Create one generator at the start of a program and pass it to functions: then an experiment can be repeated. The older `np.random.seed()` changes a global state for all the code at once, so it's better avoided.
