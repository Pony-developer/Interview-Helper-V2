**PyTorch** is NumPy with two additions: it computes on graphics cards and finds gradients itself. Most models that you'll meet are written in it, including those on Hugging Face.

> PyTorch is too large to run in the browser, so the practices of this course are in NumPy and repeat its structure. The PyTorch examples can be run on your own computer (`pip install torch`) or in Google Colab, where a graphics card is available for free.

## Tensors

A tensor is an array of numbers. Almost everything is as in NumPy:

```python
import torch

x = torch.tensor([[1.0, 2.0], [3.0, 4.0]])
x.shape                     # torch.Size([2, 2])
x @ x                       # matrix multiplication
x.sum(dim=0)                # tensor([4., 6.]): "dim" and not "axis"
x[:, 1]                     # tensor([2., 4.])
x.reshape(4), x.T, x.mean()

torch.from_numpy(array)     # from NumPy; the memory is shared
x.numpy()                   # back
```

What to watch:

- **Type.** By default real numbers are `float32`, not `float64` as in NumPy. Class numbers must be integers (`long`).
- **Device.** Data and model must be in the same place:

```python
device = "cuda" if torch.cuda.is_available() else "mps" if torch.backends.mps.is_available() else "cpu"
x = x.to(device)
model = model.to(device)
```

## Autograd

A tensor with `requires_grad=True` remembers what was done with it. `backward()` goes over the history in reverse and puts the derivatives into `.grad`:

```python
w = torch.tensor(3.0, requires_grad=True)
loss = (w * 2 - 10) ** 2    # (6 − 10)² = 16
loss.backward()
w.grad                      # tensor(-16.): 2 · (−4) · 2
```

Three things to remember:

1. Gradients **accumulate**. The next `backward()` will add to `.grad`, so before each step they're cleared.
2. When gradients aren't needed, turn off the recording: `with torch.no_grad():`. It saves memory and time.
3. `.detach()` cuts a tensor off from the history, `.item()` gives an ordinary Python number.

## Modules

A network is described by a class. In `__init__` there are the layers, in `forward` the way through them:

```python
from torch import nn

class Classifier(nn.Module):
    def __init__(self, n_in, n_hidden, n_classes):
        super().__init__()
        self.hidden = nn.Linear(n_in, n_hidden)
        self.drop = nn.Dropout(0.1)
        self.out = nn.Linear(n_hidden, n_classes)

    def forward(self, x):
        h = torch.relu(self.hidden(x))
        return self.out(self.drop(h))      # logits, without softmax

model = Classifier(64, 32, 10)
model(torch.randn(5, 64)).shape            # torch.Size([5, 10])
sum(p.numel() for p in model.parameters()) # 2410
```

`backward` isn't written: autograd works it out from `forward`. And there's no magic in how the module finds its weights: it just looks through its own attributes. You'll write this yourself in the practice.

What a module can do:

| | |
| --- | --- |
| `model.parameters()` | all the weights, for the optimizer |
| `model.to(device)` | move them to the graphics card |
| `model.train()`, `model.eval()` | training mode or work mode |
| `model.state_dict()` | a dictionary "name → numbers", for saving |

Modules are put into modules: a block of several layers, a network of several blocks. The names in `state_dict` show this: `layers.0.attention.query.weight`. When you see such names in a file of a language model, you'll know it's an ordinary nested structure.

## Shapes once more

```python
x.unsqueeze(0)              # add an axis: (64,) -> (1, 64), a batch of one example
x.squeeze(0)                # remove it
x.permute(0, 2, 1)          # change the order of the axes
x.view(5, -1)               # another shape of the same memory
```

A single example without a batch axis is the most frequent mistake when a finished model is used. And broadcasting works silently: `(5,) − (5, 1)` isn't an error but a matrix 5 × 5. If the loss looks strange, print the shapes first.
