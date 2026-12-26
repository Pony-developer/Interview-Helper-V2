Today a project rarely begins with training. It begins with a search for a model that already knows almost everything it needs.

## The Hub

**Hugging Face** is a store of models and datasets plus several libraries for working with them. Each model has a page with a card: what it was trained on, what it can do, which licence it has.

The quickest way to try something is a `pipeline`:

```python
from transformers import pipeline

classify = pipeline("text-classification", model="distilbert/distilbert-base-uncased-finetuned-sst-2-english")
classify("The delivery was late, but the support was great")      # [{'label': …, 'score': …}]

find = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")
find("My card was charged twice", candidate_labels=["payment", "delivery", "account"])
```

The second one sorts by topics that it has never been trained on: it checks whether the phrase "this text is about payment" follows from the text. This is convenient for a first version without labelled data.

Name the model yourself. Without a name a default one is taken, and it may change with a new version of the library.

## Model and tokenizer

When more control is needed, take them separately. The names of the classes begin with `Auto`, and the architecture is found by the description:

```python
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

name = "Qwen/Qwen3-0.6B"
tokenizer = AutoTokenizer.from_pretrained(name)
model = AutoModelForCausalLM.from_pretrained(name, dtype="auto", device_map="auto")

messages = [{"role": "user", "content": "Explain attention in one sentence."}]
inputs = tokenizer.apply_chat_template(messages, add_generation_prompt=True, return_tensors="pt", return_dict=True).to(model.device)
output = model.generate(**inputs, max_new_tokens=200)
print(tokenizer.decode(output[0, inputs["input_ids"].shape[1]:], skip_special_tokens=True))
```

- `AutoModel` gives vectors, `AutoModelForSequenceClassification` classes, `AutoModelForCausalLM` the next token.
- The tokenizer must be **from the same model**.
- `apply_chat_template` arranges the messages with the special tokens that the model saw in training.
- `device_map="auto"` puts the model on the available cards (it needs the `accelerate` library).

## Will it fit?

The memory for the weights is the number of parameters times the number of bytes per number:

```python
bytes_per = {"float32": 4, "bfloat16": 2, "int8": 1, "4 bits": 0.5}
for name, billions in {"BERT base": 0.11, "8 billion": 8, "70 billion": 70}.items():
    print(f"{name:10}", {kind: f"{billions * size:.1f} GB" for kind, size in bytes_per.items()})
```

```text
BERT base  {'float32': '0.4 GB', 'bfloat16': '0.2 GB', 'int8': '0.1 GB', '4 bits': '0.1 GB'}
8 billion  {'float32': '32.0 GB', 'bfloat16': '16.0 GB', 'int8': '8.0 GB', '4 bits': '4.0 GB'}
70 billion {'float32': '280.0 GB', 'bfloat16': '140.0 GB', 'int8': '70.0 GB', '4 bits': '35.0 GB'}
```

To this add the KV cache and 10–20% of a reserve. On a card with 24 GB an 8-billion model works in 16 bits, and a 70-billion one doesn't fit even in 4.

## Quantization

To store weights in 8 or 4 bits instead of 16, they're rounded to a small set of values. Each group of weights has its own **scale**:

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.neural_network import MLPClassifier

X, y = load_digits(return_X_y=True)
X = X / 16
network = MLPClassifier(64, max_iter=400, random_state=0).fit(X[:1200], y[:1200])
original = [w.copy() for w in network.coefs_]
print("float64:", round(network.score(X[1200:], y[1200:]), 3))
for bits in (8, 4, 3, 2):
    limit = 2 ** (bits - 1) - 1
    network.coefs_ = [np.round(w / (s := np.abs(w).max(axis=0) / limit)) * s for w in original]
    print(bits, "bits:", round(network.score(X[1200:], y[1200:]), 3))
```

```text
float64: 0.928
8 bits: 0.928
4 bits: 0.923
3 bits: 0.925
2 bits: 0.781
```

There's a lot of excess precision in the weights, so 8 bits cost almost nothing and 4 bits usually a little. With even fewer the quality sooner or later falls sharply: here it happens at 2 bits.

```python
from transformers import BitsAndBytesConfig

config = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.bfloat16)
model = AutoModelForCausalLM.from_pretrained(name, quantization_config=config, device_map="auto")
```

You'll also meet ready quantized files: **GPTQ** and **AWQ** for graphics cards, **GGUF** for llama.cpp and Ollama on ordinary computers.

## How to choose a model

1. **The licence.** "Open weights" may forbid commercial use or limit it.
2. **The size**, by your memory and permitted delay.
3. **The language.** Check on Ukrainian, not on English.
4. **Your own test.** Thirty to a hundred real examples with right answers say more than any public rating.
5. **Safety of the files.** Take `safetensors`, and don't turn on `trust_remote_code=True` without reading the code: it's someone else's program on your computer.

And compare with a ready API. For small amounts it's usually cheaper than a graphics card of your own that stands idle at night.
