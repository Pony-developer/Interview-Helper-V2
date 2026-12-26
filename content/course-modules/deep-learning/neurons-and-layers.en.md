In the previous course you gave a model ready features. A neural network is a model that **makes features itself**. It consists of very simple parts, and you already know one of them.

## A neuron

A neuron multiplies its inputs by weights, adds a bias and passes the sum through an **activation function**:

```python
import numpy as np

x = np.array([3.0, 1.0, 0.0])                     # visits, complaints, discount
w, b = np.array([-0.8, 1.5, -0.5]), 0.3
z = w @ x + b
print("sum:", z.round(2))
print("ReLU:", np.maximum(0, z), "| sigmoid:", (1 / (1 + np.exp(-z))).round(3))
```

```text
sum: -0.6
ReLU: 0.0 | sigmoid: 0.354
```

With a sigmoid it's exactly logistic regression. One neuron can only draw a straight border, but there will be thousands of them.

## Activations

| Function | Formula | Where |
| --- | --- | --- |
| **ReLU** | max(0, z) | hidden layers, the usual choice |
| **GELU**, SiLU | a smooth ReLU | transformers |
| **sigmoid** | 1 / (1 + e⁻ᶻ) | the output for "yes/no", gates |
| **tanh** | from −1 to 1 | recurrent networks |
| **softmax** | e^z / Σ e^z | the output for one of several classes |

Without an activation the whole idea falls apart: why, you'll see in the next lecture.

## A layer is a matrix

Several neurons that look at the same inputs are a **layer**. Put the weights of each neuron into a column, and the whole layer is one multiplication, for a whole batch of examples at once:

```python
import numpy as np

rng = np.random.default_rng(0)
x = rng.normal(size=(5, 64))                      # a batch: 5 examples, 64 features each
sizes = [64, 32, 16, 10]
parameters = 0
for i, (n_in, n_out) in enumerate(zip(sizes, sizes[1:])):
    W, b = rng.normal(0, 0.1, (n_in, n_out)), np.zeros(n_out)
    x = x @ W + b
    if i < 2:
        x = np.maximum(0, x)                      # after the last layer there's no ReLU
    parameters += W.size + b.size
    print(f"layer {i + 1}: weights {W.shape}, output {x.shape}")
print("parameters:", parameters)
```

```text
layer 1: weights (64, 32), output (5, 32)
layer 2: weights (32, 16), output (5, 16)
layer 3: weights (16, 10), output (5, 10)
parameters: 2778
```

This is a **multilayer perceptron** (MLP). The layers between the input and the output are called **hidden**. The way from the input to the answer is the **forward pass**.

Read the shapes: `(5, 64) @ (64, 32)` gives `(5, 32)`. The 5 stays through the whole network, since it's the number of examples, and they don't know about each other. When something breaks in deep learning, in half of the cases it's shapes, so print them.

In PyTorch the same is written like this. You'll meet it in the third module:

```python
from torch import nn

model = nn.Sequential(
    nn.Linear(64, 32), nn.ReLU(),
    nn.Linear(32, 16), nn.ReLU(),
    nn.Linear(16, 10),
)
```

## What the last layer gives

- **A number** (price, temperature): one neuron without an activation.
- **Yes or no**: one neuron, its output is called a **logit**, and the sigmoid turns it into a probability.
- **One class of several**: as many neurons as classes, then softmax.
- **Several labels at once** (a photo with both a cat and a dog): several neurons, each with its own sigmoid.

Networks usually return logits, and the loss function applies softmax itself: that's more exact and safer for large numbers.

## Where the knowledge is

All that a network "knows" is numbers in its weights. A model with 7 billion parameters is a few hundred such matrices with 7 billion numbers in total. Training means finding them, and that's the topic of the next module.
