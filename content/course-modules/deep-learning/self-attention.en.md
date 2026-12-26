"The animal didn't cross the street because **it** was too tired." To understand the word "it", one has to look at "animal". Attention gives a network this ability: each word chooses by itself which others to look at.

## A soft search

In a Python dictionary a key either matches or doesn't. Attention is a dictionary where everything matches **a little**:

- the **query** (Q): what this word is looking for;
- the **key** (K): how each word can be found;
- the **value** (V): what it will pass on if it's found.

A query is compared with all the keys by a dot product, softmax turns the scores into shares, and the answer is the sum of the values with these shares:

```text
attention(Q, K, V) = softmax(Q Kᵀ / √d) V
```

```python
import numpy as np

words = ["animal", "street", "it"]
K = np.array([[3.0, 0.0], [0.0, 3.0], [1.0, 1.0]])            # "a living being", "a place"
V = np.array([[10.0, 0.0], [0.0, 10.0], [0.0, 0.0]])
q = np.array([2.0, 0.3])                                      # "it" is looking for someone who gets tired
scores = K @ q / np.sqrt(2)
weights = np.exp(scores) / np.exp(scores).sum()
print(dict(zip(words, weights.round(2).tolist())))
print("the new vector of 'it':", (weights @ V).round(2))
```

```text
{'animal': 0.91, 'street': 0.02, 'it': 0.07}
the new vector of 'it': [9.09 0.25]
```

"It" has gathered the meaning of "animal". In a real network nobody writes such numbers by hand.

## Where Q, K and V come from

In **self-attention** all three are made of the same words, by multiplying their vectors by three matrices:

```python
Q, K, V = x @ W_q, x @ W_k, x @ W_v        # x: (words, size)
```

The matrices are the only thing that's learned here. The number of words isn't in their shapes, so one layer works with a text of any length.

In **cross-attention** the queries come from one place, and the keys and values from another: a translation looks at the original, text at a picture.

## Why divide by √d

The longer the vectors, the larger their dot products, and softmax turns large numbers into "all or nothing":

```python
import numpy as np

rng = np.random.default_rng(0)
softmax = lambda z: np.exp(z - z.max()) / np.exp(z - z.max()).sum()
for d in (4, 64, 1024):
    q, K = rng.normal(size=d), rng.normal(size=(1000, 10, d))
    scores = K @ q
    share = lambda s: np.mean([softmax(row).max() for row in s])
    print(f"d = {d:4}: spread {scores.std():5.1f}, the largest share {share(scores):.2f}, after dividing {share(scores / np.sqrt(d)):.2f}")
```

```text
d =    4: spread   0.7, the largest share 0.24, after dividing 0.16
d =   64: spread   8.0, the largest share 0.87, after dividing 0.32
d = 1024: spread  30.9, the largest share 0.97, after dividing 0.31
```

If one weight is 1 and the rest are 0, the gradient of softmax is close to zero and the layer doesn't learn. Dividing by √d keeps the scores at a normal size.

## Masks

Sometimes a word must not see something. Then −∞ is put in place of the score, and after softmax the share is exactly 0:

```python
import numpy as np

scores = np.array([[2.0, 1.0, 3.0], [1.0, 2.0, 5.0], [0.0, 1.0, 1.0]])
allowed = np.tril(np.ones((3, 3), bool))                      # only itself and what was before
scores = np.where(allowed, scores, -np.inf)
print((np.exp(scores) / np.exp(scores).sum(axis=1, keepdims=True)).round(2))
```

```text
[[1.   0.   0.  ]
 [0.27 0.73 0.  ]
 [0.16 0.42 0.42]]
```

- The **causal mask** hides the future. GPT learns to predict the next word and must not see it.
- The **padding mask** hides the tokens with which short texts were filled up.

Why −∞ before softmax, and not zeros after it? Because after it the shares would no longer add up to 1.

## In PyTorch

```python
import torch.nn.functional as F

out = F.scaled_dot_product_attention(q, k, v, is_causal=True)
```

This is a fast version for graphics cards (including the so-called Flash Attention). It doesn't build the whole table of weights in memory, but the result is the same. In its `attn_mask`, `True` means "may look". Careful: in the older `nn.MultiheadAttention` it's the other way round, `True` means "hidden".
