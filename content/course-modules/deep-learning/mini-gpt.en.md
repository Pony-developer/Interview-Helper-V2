Put a GPT together out of parts and speed up its generation with a KV cache. The weights are random, so it will write nonsense, but it computes in the same way as a real one.

`forward(model, ids, cache)`:

1. the vectors of tokens plus the vectors of positions. The positions continue from those already in the cache;
2. in each block: `x = x + out(attention(norm1(x)))`, then `x = x + down(relu(up(norm2(x))))`. The layer `qkv` gives Q, K and V in a row, `size` numbers each; cut each into heads as in the previous module, only there's no axis of texts here: `(heads, words, size / heads)`;
3. the K and V of the new words are added after those from the cache, and the mask lets each new word look at everything in the cache, at itself and at the new ones before it;
4. at the end normalization `model["norm"]` and multiplication by the transposed table of tokens;
5. return the logits of the new tokens and the new cache (don't change the old one).

And also:

- `generate(model, ids, n, use_cache)`: `n` times take the token with the largest logit in the last row. With a cache only the new token goes through `forward`, without it the whole text each time. Return all the tokens and how many tokens went through `forward` in total;
- `count_parameters(…)`: how many numbers `make` creates. For GPT-2 it must be 124,439,808;
- `cache_gb(…)`: how much memory the cache takes. In the checks a model with 32 and with 8 key heads is compared for a text of 8192 tokens.

## Expected output

```text
logits: (6, 50) | cache: 3 (4, 6, 4)
the future doesn't change the past: True | but changes itself: True
the order matters: True
piece by piece gives the same: True (4, 6, 4)
generated: 26 | the beginning stays: True | the same answer: True
tokens processed without a cache: 310 | with it: 25
parameters of the small one: 11184 | as in the model: 11184
GPT-2: 124,439,808
memory of a cache, GB: [4.29, 1.07]
```
