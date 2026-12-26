You already know all the parts: embeddings, attention, an MLP, normalization, residual connections. A transformer is just the order in which they're put together.

## A block

```python
def block(x):
    x = x + attention(norm1(x))      # words exchange information
    x = x + mlp(norm2(x))            # each word processes it separately
    return x
```

- **Attention** is the only place where words see each other.
- The **MLP** has two layers: it widens the vector 4 times, applies an activation and narrows it back. It has about two thirds of the block's parameters, and much of what the model knows about the world is there.
- **Residual connections** `x + …` carry the vector of each word from beginning to end, and every block adds its own correction.
- **Normalization** keeps the numbers at a normal size. Now it's placed before each part (pre-norm), since this way deep models learn more steadily.

The whole model: tokens → embeddings (+ positions) → N identical blocks → normalization → a linear layer that gives a logit for each token of the vocabulary.

## Let's count GPT-2

```python
size, layers, vocabulary, context = 768, 12, 50257, 1024
embeddings = (vocabulary + context) * size
attention = 4 * size * size + 4 * size             # W_q, W_k, W_v, W_o with biases
mlp = 2 * (size * 4 * size) + 5 * size             # there and back
norms = 2 * 2 * size
total = embeddings + layers * (attention + mlp + norms) + 2 * size
print(f"one block: attention {attention:,}, MLP {mlp:,}")
print(f"embeddings: {embeddings:,}")
print(f"total: {total:,}")
```

```text
one block: attention 2,362,368, MLP 4,722,432
embeddings: 39,383,808
total: 124,439,808
```

It's exactly the 124 million that are written in the model's description. The last linear layer isn't counted: it uses the same table as the embeddings (**weight tying**).

GPT-3 has the same scheme, but a size of 12 288 and 96 blocks: 175 billion.

## Three families

| | Sees | Learns to | Good for | Examples |
| --- | --- | --- | --- | --- |
| **Encoder** | the whole text | guess hidden words | classification, search, extracting | BERT, RoBERTa, ModernBERT |
| **Decoder** | only what's before | continue the text | generation, dialogue | GPT, Llama, Claude, Qwen |
| **Encoder-decoder** | the source fully, the answer up to the current word | turn one text into another | translation, speech recognition | T5, BART, Whisper |

Architecturally an encoder differs from a decoder by one line, the causal mask.

For ordinary tasks like "which category is this letter from" a small encoder is often better than a huge generative model: it's hundreds of times cheaper and answers in milliseconds. But decoders can do a new task without training, by a description in words.

## What has changed since 2017

The scheme has remained, but the details of modern models are different:

- **RMSNorm** instead of LayerNorm, no biases in the layers;
- **SwiGLU** instead of ReLU: an MLP with a gate;
- **RoPE** instead of a table of positions;
- **GQA**: shared heads of keys and values, so there's less memory at work;
- a **mixture of experts** (MoE): instead of one MLP there are, say, 64, and for each token a small network chooses a few of them. The model has hundreds of billions of parameters, but only a small part of them works on each token.

## Where size comes from

The quality of language models grows smoothly with the number of parameters, the amount of text and the computing: these are the **scaling laws**. In 2022 the Chinchilla work showed that many models were too large for their data, and that about 20 tokens of text per parameter is a reasonable proportion for training. Today smaller models are trained on far more text: training is more expensive, but then they're cheaper in use.

```python
class Block(nn.Module):
    def __init__(self, size, heads):
        super().__init__()
        self.heads = heads
        self.norm1, self.norm2 = nn.LayerNorm(size), nn.LayerNorm(size)
        self.qkv, self.out = nn.Linear(size, 3 * size), nn.Linear(size, size)
        self.mlp = nn.Sequential(nn.Linear(size, 4 * size), nn.GELU(), nn.Linear(4 * size, size))

    def forward(self, x):
        b, n, size = x.shape
        q, k, v = (t.view(b, n, self.heads, -1).transpose(1, 2) for t in self.qkv(self.norm1(x)).chunk(3, dim=-1))
        a = F.scaled_dot_product_attention(q, k, v, is_causal=True)
        x = x + self.out(a.transpose(1, 2).reshape(b, n, size))
        return x + self.mlp(self.norm2(x))
```

These lines are the heart of GPT. Everything else is their number and the text on which they were trained.
