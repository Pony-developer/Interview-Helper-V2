The last layer of a language model gives a number for each token of the vocabulary, a **logit**. Logits can be of any size and sign. **Softmax** turns them into probabilities:

```text
pᵢ = exp(zᵢ) / Σⱼ exp(zⱼ)
```

`exp` makes every number positive, and dividing by the sum makes the total 1. The order is kept: the largest logit gets the largest probability.

```python
import numpy as np

def softmax(z):
    e = np.exp(z - z.max())
    return e / e.sum()

z = np.array([2.0, 1.0, 0.0])
print(softmax(z).round(3))
print(softmax(z + 100).round(3))
print((softmax(z)[0] / softmax(z)[1]).round(3), np.exp(1).round(3))
```

```text
[0.665 0.245 0.09 ]
[0.665 0.245 0.09 ]
2.718 2.718
```

Only the **differences** matter: one more in a logit means e ≈ 2.718 times more probability. So the maximum can be subtracted first, and `exp` won't overflow. For two classes softmax is the same as the sigmoid of the difference.

## Temperature

Divide the logits by a number T before softmax:

```python
import numpy as np

def softmax(z):
    e = np.exp(z - z.max())
    return e / e.sum()

z = np.array([2.0, 1.0, 0.0])
for t in (0.25, 1.0, 4.0):
    print("T =", t, softmax(z / t).round(3))
```

```text
T = 0.25 [0.982 0.018 0.   ]
T = 1.0 [0.665 0.245 0.09 ]
T = 4.0 [0.419 0.326 0.254]
```

- **T < 1** sharpens the distribution: the best token gets almost everything;
- **T = 1** is the model as it was trained;
- **T > 1** flattens it: more variety and more nonsense.

T = 0 would be a division by zero, so it's treated as "take the most probable", which is called **greedy** decoding.

## Sampling

Then a token is drawn at random in proportion to the probabilities. The usual way is to line up segments with the lengths p₁, p₂, … from 0 to 1, take a random number u, and see where it falls:

```python
import numpy as np

tokens = ["blue", "clear", "falling"]
p = np.array([0.7, 0.25, 0.05])
print(np.cumsum(p).round(2))

rng = np.random.default_rng(7)
u = rng.random(8)
print(u.round(2))
print([tokens[np.searchsorted(np.cumsum(p), x, side="right")] for x in u])
```

```text
[0.7  0.95 1.  ]
[0.63 0.9  0.78 0.23 0.3  0.87 0.01 0.82]
['blue', 'clear', 'clear', 'blue', 'blue', 'clear', 'blue', 'clear']
```

The same `seed` gives the same random numbers, and so the same result. Real APIs don't always guarantee it: calculations in parallel and in batches round differently.

## Cutting off the tail

A vocabulary has a hundred thousand tokens. Each strange one has a tiny probability, but together they add up, and sooner or later one is drawn. Two filters remove the tail:

- **top-k** keeps the k most probable tokens;
- **top-p** (nucleus sampling) keeps the smallest set whose sum reaches p. It adapts: when the model is sure, one token remains, when it isn't, many.

What remains is divided by its sum again.

## What to choose

| Task | Temperature |
| --- | --- |
| extracting data, classification, tools | 0 or close to it |
| answers from documents | low |
| ideas, stories, several variants | 0.7–1 |

A low temperature makes answers **more stable, not more true**: if the most probable token is wrong, you'll get the same mistake each time. Some newer models don't let you change these parameters at all, so check the documentation of the one you use.
