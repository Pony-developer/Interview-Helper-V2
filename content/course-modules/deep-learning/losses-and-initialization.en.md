Before the first step two things have to be decided: what we count as a mistake, and which numbers the weights begin with. A wrong choice of either looks the same: "the network doesn't learn".

## Losses

| Task | Loss | In PyTorch |
| --- | --- | --- |
| a number | mean squared error; with outliers, Huber | `nn.MSELoss`, `nn.HuberLoss` |
| yes/no, several labels at once | binary cross-entropy | `nn.BCEWithLogitsLoss` |
| one class of several, the next token | cross-entropy | `nn.CrossEntropyLoss` |
| similar things nearby | contrastive | `nn.CosineEmbeddingLoss`, InfoNCE |

Both cross-entropies take **logits**. A frequent mistake is to put softmax at the end of the network **and** use `CrossEntropyLoss`: softmax gets applied twice, there's no error, and the training is slow and weak.

Cross-entropy is chosen for classes, and not accuracy, because accuracy changes in jumps: a small change of a weight doesn't change it at all, and its gradient is zero.

## What the loss should be at the start

Before the training the network knows nothing, so for `K` classes each should have a chance of about `1/K`, and the loss is `ln K`:

```python
import math

for name, k in {"yes/no": 2, "digits": 10, "ImageNet": 1000, "tokens of a GPT": 50257}.items():
    print(f"{name}: {math.log(k):.2f}")
```

```text
yes/no: 0.69
digits: 2.30
ImageNet: 6.91
tokens of a GPT: 10.82
```

If you see 14 and not 2.3 at the first step, the network begins with confident nonsense: the weights are too large, or the data isn't scaled. This is the cheapest check in deep learning, and it takes one line.

## Why the initial weights matter

**Zeros won't do.** All the neurons of a layer get the same gradients and remain copies of each other. The weights have to be random.

**But which size?** The signal goes through dozens of layers, and each one multiplies it:

```python
import numpy as np

def last_spread(scale, depth=30, width=256):
    rng = np.random.default_rng(0)
    h = rng.normal(size=(200, width))
    for _ in range(depth):
        h = np.maximum(0, h @ rng.normal(0, scale, (width, width)))
    return h.std()

for name, scale in {"0.01": 0.01, "0.2": 0.2, "√(2/256)": np.sqrt(2 / 256)}.items():
    print(f"spread of the weights {name}: after 30 layers {last_spread(scale):.1e}")
```

```text
spread of the weights 0.01: after 30 layers 2.9e-29
spread of the weights 0.2: after 30 layers 3.1e+10
spread of the weights √(2/256): after 30 layers 7.0e-01
```

With small weights nothing reaches the end; with large ones the numbers grow to the sky. The same happens to the gradient on the way back: it **vanishes** or **explodes**.

A sum of `n` random terms has a spread `√n` times larger, so the weights are divided by it:

- **He**: √(2 / n_in), for ReLU (two, because ReLU cuts off a half);
- **Xavier (Glorot)**: about √(1 / n_in), for tanh and sigmoid.

PyTorch does something of the kind by default, so usually there's nothing to do. But when you write your own layer or a very deep network, remember this.

## Vanishing gradients

The slope of a sigmoid is at most 0.25. Ten layers multiply it: 0.25¹⁰ ≈ 0.000001, and the first layers don't learn at all. Because of this, networks deeper than a few layers couldn't be trained for a long time. What solved it:

- **ReLU** and its relatives, with a slope of 1 for positive values;
- a proper **initialization**;
- **normalization** of the outputs of layers (module 4);
- **residual connections** `x + f(x)`, by which the gradient gets to the beginning untouched (modules 5 and 8).

ReLU has a trouble of its own: a neuron that gives zero for all examples gets no gradient and stays **dead** forever. This happens after a step that's too large. The remedy is a smaller learning rate, or GELU and Leaky ReLU.

## Scale the inputs

The initialization assumes that the inputs are about 1 in size. Pixels from 0 to 255 or an income in hryvnias break this from the first layer. Standardize the features or divide the pixels by 255, just as for linear models.
