Write multi-head attention with masks, the main part of any transformer.

- `attention(q, k, v, mask)`: `softmax(q @ kᵀ / √size) @ v` over the last two axes, where `size` is the length of a query. Where `mask` is `False`, the score is −∞. Return the answers and the weights. The function must work for any number of axes in front;
- `causal_mask(n)`: `(n, n)`, position `i` may look at the positions `0…i`;
- `padding_mask(lengths, n)`: `(texts, 1, 1, n)`, `True` for real tokens. Such a shape is broadcast over the heads and over the queries;
- `split_heads(x, heads)`: from `(texts, n, size)` to `(texts, heads, n, size / heads)`. Reshape first, then swap the axes. A reshape straight to the final shape would mix up the words;
- `join_heads(x)`: back;
- `MultiHead.forward(x, mask)`: multiply by `W_q`, `W_k`, `W_v`, split into heads, attention, join, multiply by `W_o`.

The checks show what the masks are for: changed words in the future don't influence the past, and a text filled up to a common length gives the same as it does alone.

## Expected output

```text
a soft search: [[2.5]] [[0.0, 0.5, 0.5]]
the third is closed: [[2.0]] [[0.0, 1.0, 0.0]]
[[1, 0, 0], [1, 1, 0], [1, 1, 1]]
padding: (2, 1, 1, 3) [[[[1, 0, 0]]], [[[1, 1, 1]]]]
heads: (1, 3, 4, 2) [2.0, 3.0] | back: True
shapes: (2, 5, 12) (2, 3, 5, 5) | rows add up to 1: True
the past doesn't see the future: True | without a mask it does: True
a filled text gives the same as alone: True
two masks together: (2, 1, 5, 5) [1, 1, 1, 0, 0]
one head is plain attention: True
```
