A classifier does the same work for each request. A language model doesn't: one client gets an answer of ten words, another one of a thousand, and every word is a separate pass through the network. That's why there are special servers for LLMs.

## Two phases

1. **Reading the prompt** (*prefill*). All the tokens of the input are processed at once, and it's the calculations that are the bottleneck. This determines the **TTFT** (*time to first token*).
2. **Writing the answer** (*decode*). One token after another, and here the bottleneck is reading memory. This determines the time between tokens, the **TPOT** (*time per output token*).

So "how fast is it?" is always at least two numbers. For a chat the first one is more important, and for writing long documents the second one.

## The KV cache

In order not to reread the whole text for each new token, the server keeps intermediate results for all the previous ones: the **KV cache**. It lives in the memory of the graphics card, and very often it's **what runs out first**, not the computing power:

```python
def kv_bytes(layers, heads, size, bytes_per_number=2):
    return 2 * layers * heads * size * bytes_per_number    # keys and values for one token

per_token = kv_bytes(layers=36, heads=8, size=128)          # a model with 8 billion parameters
weights = 8e9 * 2 / 2**30
free = 48 * 0.9 - weights
print(f"weights: {weights:.1f} GiB, for one token of the cache: {per_token / 1024:.0f} KiB")
for tokens in (2_000, 16_000, 100_000):
    one = tokens * per_token / 2**30
    print(f"a conversation of {tokens:>7,} tokens: {one:>5.2f} GiB, on a 48 GiB card there's room for {int(free / one)}")
```

```text
weights: 14.9 GiB, for one token of the cache: 144 KiB
a conversation of   2,000 tokens:  0.27 GiB, on a 48 GiB card there's room for 103
a conversation of  16,000 tokens:  2.20 GiB, on a 48 GiB card there's room for 12
a conversation of 100,000 tokens: 13.73 GiB, on a 48 GiB card there's room for 2
```

Hence the practical consequences: long contexts are expensive not only in tokens, and the limit `max_model_len` directly affects how many people can be served at once.

## Continuous batching

If you collect 4 requests and wait until all of them have been finished, the short ones will be waiting for the longest. **Continuous batching** frees a place as soon as one answer has ended, and immediately gives it to the next one in the queue:

```python
import heapq

lengths = [20, 500, 30, 40, 60, 450, 25, 35, 300, 20, 50, 30]      # tokens in the answers
slots = 4

static = sum(max(lengths[i:i + slots]) for i in range(0, len(lengths), slots))
free = [0] * slots
for length in lengths:
    heapq.heappush(free, heapq.heappop(free) + length)
print("steps with fixed batches:   ", static)
print("steps with continuous ones: ", max(free))
print(f"useful work: {sum(lengths) / (static * slots):.0%} -> {sum(lengths) / (max(free) * slots):.0%}")
```

```text
steps with fixed batches:    1250
steps with continuous ones:  500
useful work: 31% -> 78%
```

The same card does the same work more than twice as fast. That's why a language model isn't served with a homemade loop but with a ready server: vLLM, SGLang, or TensorRT-LLM. They can do this themselves, as well as share the memory out in small pages without gaps, and keep the cache of common beginnings of prompts.

```bash
vllm serve Qwen/Qwen3-8B --max-model-len 16384 --gpu-memory-utilization 0.9
```

The server has an interface like the well-known APIs, so programs hardly have to be changed.

## How to fit in and speed up

- **Quantization**: weights of 8 or 4 bits instead of 16. Half the memory or a quarter of it, and the quality usually falls slightly, but check that on **your own** cases.
- **A smaller model** for simple requests.
- **A common beginning** of prompts: the server reads it once.
- **Speculative decoding**: a small model guesses several tokens ahead, and the big one checks them all in a single pass. The answer is the same, but it comes faster.
- **Several cards** for one model when it doesn't fit into one.

## What to look at

- TTFT and TPOT, by percentiles;
- the share of the KV cache that's in use: above 90% the server begins to push requests out and count them anew;
- how many requests are being processed and how many are waiting;
- tokens per second from the card: this is what the price of a token is made of.

Throughput and speed for an individual pull in different directions: a large batch gives more tokens per second in total and fewer to each client. So first the promise ("the first word within 2 seconds for 95%"), and then as many requests in a batch as it allows.
