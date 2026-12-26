"How much memory does an 8-billion model need?" They don't wait for an exact number. They wait to see that you can estimate it in a minute without a search engine.

## How much the weights take

The rule: **a billion parameters is as many gigabytes as there are bytes for a number**. 16 bits is 2 bytes, 4 bits is half a byte.

- 8 billion in 16 bits: 16 GB; in 4 bits: 4 GB;
- 70 billion in 16 bits: 140 GB, which means several cards; in 4 bits: 35 GB.

For training with Adam in full precision you need much more: weights, gradients and two moving averages, that is about 16 bytes for a parameter, without counting the activations. For 8 billion that's 128 GB. That's why LoRA exists.

## Where the parameters come from

Let's count a model with the sizes of the open Llama 3 8B: 32 layers, a dimension of 4096, 32 heads, of which keys and values have only 8, a hidden dimension of 14,336, and a vocabulary of 128,256.

```python
layers, d, heads, kv_heads, hidden, vocab = 32, 4096, 32, 8, 14_336, 128_256
head = d // heads

attention = d * d + 2 * d * (kv_heads * head) + d * d     # Q, then K and V, then the output
feed_forward = 3 * d * hidden                             # three matrices in SwiGLU
embeddings = 2 * vocab * d                                # the input and the output ones
total = layers * (attention + feed_forward) + embeddings
print(f"attention {layers * attention / 1e9:.1f}, feed-forward {layers * feed_forward / 1e9:.1f}, embeddings {embeddings / 1e9:.1f}")
print(f"total: {total / 1e9:.2f} billion, {total * 2 / 1e9:.0f} GB in 16 bits, {total / 2 / 1e9:.0f} GB in 4 bits")

per_token = 2 * layers * kv_heads * head * 2              # K and V, 2 bytes for a number
print(f"KV cache: {per_token / 1024:.0f} KB for a token, {per_token * 8192 / 2**30:.0f} GB for 8,192 tokens")
free = 24e9 - total * 2 - 2e9                             # a card with 24 GB, 2 GB for other needs
print(f"conversations of 8,192 tokens at the same time: {int(free // (per_token * 8192))}")
```

```text
attention 1.3, feed-forward 5.6, embeddings 1.1
total: 8.03 billion, 16 GB in 16 bits, 4 GB in 4 bits
KV cache: 128 KB for a token, 1 GB for 8,192 tokens
conversations of 8,192 tokens at the same time: 5
```

What's useful to notice:

- most of the parameters are in the feed-forward blocks and not in attention;
- the cache is counted **for each conversation**, and it's exactly what limits the number of users;
- with 32 heads for keys and values instead of 8, the cache would be four times bigger: that's why they're shared (GQA).

## Speed

A rough estimate for generation: to produce one token, all the weights have to be read once. A card that reads 1,000 GB a second, with 16 GB of weights, gives no more than 1000 / 16 ≈ 60 tokens a second for one conversation. So generation is limited by the **memory bandwidth** and not by the calculations; and that's why batches are so advantageous: the weights are read once for all.

## How to say it aloud

> "Eight billion by two bytes is 16 gigabytes for the weights. Plus the cache: about 128 kilobytes for a token, that is one gigabyte for a conversation of eight thousand. On a card with 24 gigabytes there'd be room for about five conversations at once. If more are needed, I'd quantize to 4 bits: 12 gigabytes will be freed."

It's all in five sentences: a rule, a number, a conclusion, an action. Round boldly, but name the assumptions.

## Numbers worth remembering

- a token is about 4 characters in English and noticeably less in Ukrainian;
- a page of text is 500–700 tokens in English;
- there are 86,400 seconds in a day, roughly 100,000;
- a million requests a day is about 12 a second, and at the peak 3–5 times more;
- a million vectors of 1,000 numbers of 4 bytes is 4 GB.
