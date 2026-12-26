One attention looks for one kind of connection. But a word needs several at once: to which noun does this adjective belong, who's doing the action, where the bracket was opened.

## Many heads

**Multi-head attention** cuts the vectors into parts, performs attention in each separately and joins the answers:

```text
768 numbers = 12 heads × 64 numbers
(texts, words, 768) → (texts, 12, words, 64) → attention → (texts, words, 768) → @ W_o
```

There's no more work than with one head, since each one is smaller. The last matrix `W_o` mixes what the heads have found. Some heads can be explained: one looks at the previous word, another connects a verb with its object, a third finds the previous occurrence of the same word and copies what came after it. But most of them don't have such a clear role.

## Attention doesn't know the order

There's no word number in the formula. Shuffle the words, and each will get the same answer:

```python
import numpy as np

rng = np.random.default_rng(0)
W_q, W_k, W_v = rng.normal(size=(3, 4, 4))

def attention(x):
    s = (x @ W_q) @ (x @ W_k).T / 2
    return np.exp(s) / np.exp(s).sum(axis=1, keepdims=True) @ (x @ W_v)

man, bit, dog = rng.normal(size=(3, 4))
print("'dog' in 'man bit dog':", attention(np.array([man, bit, dog]))[2].round(2))
print("'dog' in 'dog bit man':", attention(np.array([dog, bit, man]))[0].round(2))
```

```text
'dog' in 'man bit dog': [-1.    0.64 -0.49  0.07]
'dog' in 'dog bit man': [-1.    0.64 -0.49  0.07]
```

Who bit whom is lost. So the position has to be added to the network on purpose.

## Three ways to tell the position

- **Learned**: a second embedding table, "position → vector", which is added to the vectors of words. BERT and GPT-2 did so. A position beyond the table (over 1024 in GPT-2) simply doesn't exist.
- **Sinusoidal**: the vector of a position is made of sines and cosines with different periods, like the hands of a clock: some go fast, others slowly. This was in the first transformer.
- **RoPE** (rotary): nothing is added; instead the queries and keys are **turned** by an angle proportional to the position. The dot product of two turned vectors depends only on the **difference** of the angles, that is, on the distance between the words. This is used by Llama, Qwen, Mistral and most new models.

```python
import numpy as np

turn = lambda v, angle: np.array([v[0] * np.cos(angle) - v[1] * np.sin(angle), v[0] * np.sin(angle) + v[1] * np.cos(angle)])
q, k = np.array([1.0, 0.5]), np.array([0.8, -0.3])
for i, j in ((2, 5), (52, 55), (2, 9)):
    print(f"positions {i} and {j}: {turn(q, 0.1 * i) @ turn(k, 0.1 * j):.3f}")
```

```text
positions 2 and 5: 0.828
positions 52 and 55: 0.828
positions 2 and 9: 0.948
```

The first two answers coincide: the distance is the same. So a rule like "look three words back" is learned once and works anywhere in a text.

## How much it costs

The table of weights has `n × n` numbers for each head. If a text is twice as long, there's four times more work:

```python
for n in (1_000, 10_000, 100_000):
    print(f"{n:>7} words: {n * n:>14,} pairs in each head of each layer")
```

```text
   1000 words:      1,000,000 pairs in each head of each layer
  10000 words:    100,000,000 pairs in each head of each layer
 100000 words: 10,000,000,000 pairs in each head of each layer
```

So a lot is done to make it cheaper:

- **Flash Attention** counts in pieces that fit into the fast memory of the card. The result is exact, and there's no need to keep the table;
- **a sliding window**: a word sees only, say, the 4096 previous ones;
- **grouped-query attention** (GQA): several query heads share one key and value head, so there's less to keep in memory during generation.

A long context isn't free in quality either: models find information in the middle of a very long text worse than at the beginning and the end. So don't put in "everything, just in case".

## Is attention an explanation?

A picture of the weights looks convincing: "the model looked at this word". But the weights only say where the information was taken from in one head of one layer, and not why the answer is such. Use them as a hint, not as proof.
