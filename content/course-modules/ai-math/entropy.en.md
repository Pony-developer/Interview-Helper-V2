"The sun rose today" tells you nothing new. "It snowed in July" does. **Information theory** measures news by how unlikely it was.

## Surprise

The information in an event with the probability p is

```text
I = −log p = log(1/p)
```

- a certain event, p = 1, gives 0;
- the rarer the event, the larger the number;
- for independent events the surprises add up, because the logarithm turns a product into a sum.

With log₂ the unit is a **bit**: the answer to one question "yes or no" with equal chances. With the natural logarithm it's a **nat**. Machine learning uses nats; one nat is about 1.44 bits.

```python
import math

for event, p in [("heads", 1 / 2), ("a six on a die", 1 / 6), ("one card of 52", 1 / 52), ("sure thing", 1.0)]:
    print(f"{event}: {math.log2(1 / p):.2f} bits, {math.log(1 / p):.2f} nats")
```

```text
heads: 1.00 bits, 0.69 nats
a six on a die: 2.58 bits, 1.79 nats
one card of 52: 5.70 bits, 3.95 nats
sure thing: 0.00 bits, 0.00 nats
```

## Entropy

**Entropy** is the average surprise of a distribution, or how hard it is to predict the outcome:

```text
H(p) = −Σᵢ pᵢ log pᵢ
```

```python
import numpy as np

def entropy(p):
    p = np.array(p)
    p = p[p > 0]                      # 0 · log 0 counts as 0
    return float(-(p * np.log2(p)).sum()) + 0.0

for name, p in [("fair coin", [0.5, 0.5]), ("bent coin", [0.9, 0.1]), ("two heads", [1.0, 0.0]), ("8 equal options", [1 / 8] * 8)]:
    print(name, round(entropy(p), 3))
```

```text
fair coin 1.0
bent coin 0.469
two heads 0.0
8 equal options 3.0
```

- The entropy is zero when the outcome is certain.
- It's the largest when all options are equally likely: `log n` for n options.
- So 3 bits for eight options means that three yes/no questions are needed.

## Entropy as compression

Entropy is also the limit of compression: on average you can't spend fewer bits per symbol than H. Frequent symbols get short codes, rare ones long codes:

```python
import math

codes = {"a": ("0", 0.5), "b": ("10", 0.25), "c": ("110", 0.125), "d": ("111", 0.125)}
average = sum(len(code) * p for code, p in codes.values())
entropy = -sum(p * math.log2(p) for _, p in codes.values())
print("average length:", average, "| entropy:", entropy, "| equal codes:", math.log2(4))
```

```text
average length: 1.75 | entropy: 1.75 | equal codes: 2.0
```

Predicting well and compressing well are the same skill. That's why a language model can be seen as a compressor of text, and the loss as the number of nats it spends per token.

## Where it's useful

- **Uncertainty of a model.** A next-token distribution with low entropy means "I'm sure", with high entropy "it could be anything". It's a cheap signal for sending an answer to a person or to a larger model. But remember that a model can be sure and wrong.
- **Decision trees** choose the question after which the entropy of the classes falls the most. This fall is called **information gain**.
- **Temperature** changes entropy: the higher T, the higher H.

```python
import numpy as np

z = np.array([3.0, 1.0, 0.5, 0.0])
for t in (0.5, 1.0, 2.0):
    p = np.exp(z / t) / np.exp(z / t).sum()
    print("T =", t, "entropy:", (-(p * np.log2(p)).sum()).round(2), "of at most", np.log2(4))
```

```text
T = 0.5 entropy: 0.21 of at most 2.0
T = 1.0 entropy: 1.05 of at most 2.0
T = 2.0 entropy: 1.72 of at most 2.0
```
