An AI engineer rarely trains large networks from scratch, but works with them every day. So they ask not for proofs but for an understanding of what's inside and what follows from it for speed, memory and quality.

## Training

**What does backpropagation do?** It calculates by the chain rule how much the loss will change from a small change of each weight, moving from the end to the beginning and using what's already been calculated. The optimizer then changes the weights.

**Why did gradients vanish in deep networks, and what helped?** They're multiplied at each layer, and numbers less than one quickly turn into nothing. What helped: residual connections (`x + f(x)`), normalization, activations like ReLU, careful initialization.

**The loss has become `nan`. What will you do?** I'll lower the learning rate, clip the gradients, check the data for gaps and logarithms of zero, look at which step it happened. And I'll try to overtrain the network on ten examples: if it can't do even that, there's a mistake in the code.

**Why is dropout off when the model answers?** It's needed only in training, so that the network doesn't rely on single neurons. In PyTorch this is what `model.eval()` is for; to forget about it is a classic mistake.

## Transformers

**Explain attention to a person who's not from our field.** Every word looks at the others and decides whom to listen to. In "the cat didn't fit into the box because it was too big" attention helps to connect "it" with the cat.

**And now to a colleague.** Each token gives a query, a key and a value. The products of the query with all the keys are divided by √d and turned into shares by a softmax; the output is the sum of the values with these shares.

**Why divide by √d?** Otherwise with a large dimension the products are large, the softmax gives almost one and zeros, and the gradients disappear.

**Why several heads?** Each looks for its own kind of connection: the previous word, the subject, a bracket.

**Why are positions needed?** Attention by itself doesn't know the order: the same words in a different order would give the same outputs. Today rotary codes (RoPE) are most often used, which rotate queries and keys.

**How does an encoder differ from a decoder?** An encoder (BERT) sees the whole text: classification, embeddings. A decoder (GPT) sees only what's before, and so can continue a text.

## Using them

**Why is the first token slow and the rest fast?** The whole prompt has to be processed before the first one. Then keys and values are taken from the **KV cache**, and only one new token is computed. So a long prompt lengthens the time to the first token, and a long answer the total time.

```python
def products(prompt, answer, cache):
    """How many pairs "a query and a key" have to be counted, for one head of one layer."""
    if cache:
        return prompt * (prompt + 1) // 2 + sum(prompt + i for i in range(1, answer))
    return sum((prompt + i) * (prompt + i + 1) // 2 for i in range(answer))

for prompt, answer in ((100, 10), (1000, 500), (1000, 2000)):
    without, with_cache = products(prompt, answer, False), products(prompt, answer, True)
    print(f"{prompt} + {answer}: {without:,} against {with_cache:,}, {without / with_cache:.0f} times fewer")
```

```text
100 + 10: 55,165 against 5,995, 9 times fewer
1000 + 500: 395,833,250 against 1,124,250, 352 times fewer
1000 + 2000: 4,333,333,000 against 4,498,500, 963 times fewer
```

**What are quantization and LoRA?** Quantization stores weights in fewer bits (4 instead of 16): less memory, often faster, a small loss of quality that has to be measured. LoRA trains small additional matrices instead of all the weights, so fine-tuning fits into one card.

**What's a mixture of experts?** Each layer has several blocks, and a router chooses one or two for each token. There are many weights in memory, but few of them work on each token.
