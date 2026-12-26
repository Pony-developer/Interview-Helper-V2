A language model doesn't see letters or words. It gets a list of numbers and returns the probability of the next number. Many of its oddities come from this.

## Tokens

Whole words don't suit: there are millions of them, and new ones appear every day. Letters don't suit either: texts become too long. In the middle there's **BPE** (byte pair encoding): begin with separate bytes and glue the most frequent pair of neighbours together, thousands of times.

```python
from collections import Counter

text = list("low lower lowest slow slower slowest new newer newest")
for _ in range(6):
    pair = Counter(zip(text, text[1:])).most_common(1)[0][0]
    glued, i = [], 0
    while i < len(text):
        step = 2 if tuple(text[i:i + 2]) == pair else 1
        glued.append("".join(text[i:i + step]))
        i += step
    text = glued
    print(pair, "->", len(text), "tokens")
print(text)
```

```text
('l', 'o') -> 47 tokens
('lo', 'w') -> 41 tokens
('low', 'e') -> 37 tokens
('r', ' ') -> 34 tokens
('s', 't') -> 31 tokens
('n', 'e') -> 28 tokens
['low', ' ', 'lowe', 'r ', 'lowe', 'st', ' ', 's', 'low', ' ', 's', 'lowe', 'r ', 's', 'lowe', 'st', ' ', 'ne', 'w', ' ', 'ne', 'w', 'e', 'r ', 'ne', 'w', 'e', 'st']
```

Frequent words become one token, rare ones are put together out of parts. (Real tokenizers first cut the text into words, so that tokens don't grow across a space. The space itself usually sticks to the beginning of a word.) GPT-2 has 50 257 tokens in its vocabulary, modern models have 100–250 thousand.

What follows from this:

- **The price and the limits are counted in tokens.** In English a token is about 4 characters. In Ukrainian it's fewer, so the same text costs more.
- **Letters aren't visible.** Counting the letters in a word or turning it backwards is difficult for a model.
- **Numbers** are cut in unexpected places, so arithmetic suffers. Let code do the counting.
- **Each model has its own tokenizer.** Feed it numbers from another one, and there will be nonsense without any error.

## How a model learns

1. **Pretraining.** A huge amount of text and one task: predict the next token. The loss is cross-entropy, and the answers are the same text shifted by one:

```python
logits = model(ids[:, :-1])
loss = F.cross_entropy(logits.reshape(-1, vocabulary), ids[:, 1:].reshape(-1))
```

Thanks to the causal mask each position of a text is a separate example. This stage takes nearly all the money. The result is a **base** model: it continues texts but doesn't answer questions.

2. **Instruction tuning** (SFT): tens of thousands of examples "request → good answer".
3. **Preferences** (RLHF, DPO): the model is trained to give answers that people or rules rate higher. For reasoning models, reinforcement learning on tasks with a checkable answer is added.

## Generation

The model gives probabilities, one token is chosen by them, added to the text, and everything begins again. **Temperature**, top-k and top-p, which you wrote in the mathematics course, decide how bold the choice is.

A naive loop processes the whole text again at every step. But thanks to the causal mask, the keys and values of the past words never change, so they can be kept. This is the **KV cache**:

```python
prompt, answer = 1000, 500
without = sum(prompt + i for i in range(answer))
print("tokens processed without a cache:", f"{without:,}")
print("with it:", f"{prompt + answer - 1:,}")

layers, heads, head_size, two_bytes = 32, 8, 128, 2       # a model of 8 billion parameters
per_token = 2 * layers * heads * head_size * two_bytes
print(f"memory: {per_token // 1024} KB per token, {per_token * 8192 / 2**30:.0f} GB for 8192 tokens")
```

```text
tokens processed without a cache: 624,750
with it: 1,499
memory: 128 KB per token, 1 GB for 8192 tokens
```

From here come the two phases that you see in any chat:

- **reading the prompt**: all the tokens at once, in parallel. This is the wait for the first word;
- **generation**: one token at a time. The speed is limited not so much by computing as by reading the weights from memory.

The cache takes up memory for each user separately, so it limits how many people one card can serve.

## How it's sped up

- **Batches on the go**: new requests join in without waiting for the others to finish (vLLM, TGI).
- **Prompt caching**: the common beginning, for example long instructions, is computed once. So put what doesn't change first.
- **Speculative decoding**: a small model writes a draft of several tokens, and the large one checks them all in one pass.
- **Quantization**, which is in the next module.

## Base or instruct

On Hugging Face the same model often comes in two versions: `…-Base` and `…-Instruct`. For a dialogue take the second one and be sure to use its **chat template**: special tokens that separate the messages. Without it even a good model answers strangely.
