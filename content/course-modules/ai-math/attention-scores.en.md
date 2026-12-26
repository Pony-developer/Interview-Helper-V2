You already know everything needed for the central formula of modern language models, **scaled dot-product attention**:

```text
weights = softmax( Q·Kᵀ / √d )
output  = weights · V
```

Every token has three vectors: a **query** ("what am I looking for"), a **key** ("what do I offer") and a **value** ("what I pass on"). The dot products of queries and keys say how much each token should listen to each other one; `softmax`, which is ready, turns each row into weights with the sum of 1; the output is a linear combination of the values.

Write `attention(Q, K, V, causal=False)` and return `(output, weights)`:

- `d` is the size of the last axis of `K`;
- it must work for the shapes `(tokens, d)` and `(batch, tokens, d)`, so swap the **last two** axes of `K`;
- with `causal=True` a token sees only itself and the ones before it. Before `softmax` put `-np.inf` where column > row: such weights become exactly 0. `np.triu(..., k=1)` selects the elements above the diagonal.

The zeros in the causal weights show that a model that generates text can't look into the future.

## Expected output

```text
[[0.446 0.108 0.446]
 [0.108 0.446 0.446]
 [0.164 0.164 0.673]]
[1. 1. 1.]
[[6.69 3.31]
 [3.31 6.69]
 [5.   5.  ]]
[[1.    0.    0.   ]
 [0.196 0.804 0.   ]
 [0.164 0.164 0.673]]
[[10.    0.  ]
 [ 1.96  8.04]
 [ 5.    5.  ]]
(4, 6, 8) (4, 6, 6) True
```
