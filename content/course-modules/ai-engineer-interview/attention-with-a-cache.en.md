"Write attention. Good. And now with a KV cache." This is how the conversation often goes. Everything is in NumPy, for one text without a batch dimension.

The weights are ready: a dictionary with the matrices `q`, `k`, `v`, `o` of the size `(d, d)`. In each head there are `d // heads` numbers.

`split(x, heads)`: from `(tokens, d)` make `(heads, tokens, d // heads)`.

`attention(x, weights, heads)`: causal multi-head attention: each token sees only itself and those before it. The output is `(tokens, d)`. Scores: `q @ kᵀ / sqrt(d // heads)`, a softmax over the last axis, then the heads are joined back and multiplied by `o`.

`Cache()`: an object with the fields `k` and `v`, `None` at first.

`step(x, weights, heads, cache)`: the same, but `x` contains only the **new** tokens (one or several), and the keys and values of the previous ones are taken from the cache. The new ones are added to the cache. The output, only for the new tokens, must coincide with the corresponding rows of `attention` for the whole text. Mind the mask: if there are several new tokens, they mustn't see each other's future either.

`cache_bytes(layers, kv_heads, head_dim, tokens, bits)`: how many bytes the cache of a whole model takes.

## Expected output

```text
split: (3, 2, 4) [[4, 5, 6, 7], [16, 17, 18, 19]]
attention: (7, 12) [[-2.215, 0.799, 2.105, -1.28], [-0.852, -0.668, 0.743, -0.118]]
the future isn't visible: True | but the past is: True
[1, 1, 1, 1, 1, 1, 1]: the same | the cache: (3, 7, 4)
[4, 1, 1, 1]: the same | the cache: (3, 7, 4)
[3, 4]: the same | the cache: (3, 7, 4)
[7]: the same | the cache: (3, 7, 4)
the cache of a model: ['1 GB', '4 GB', '20 GB']
```
