In PyTorch there's no `fit`. You write the loop yourself, and it's nearly the same in all projects, from ten lines for digits to the training of a language model.

## Data

A **Dataset** knows how many examples there are and how to get one of them. A **DataLoader** gathers them into batches, shuffles and loads in parallel:

```python
import torch
from torch.utils.data import DataLoader, Dataset

class Tickets(Dataset):
    def __init__(self, texts, labels, tokenize):
        self.texts, self.labels, self.tokenize = texts, labels, tokenize

    def __len__(self):
        return len(self.texts)

    def __getitem__(self, i):
        return torch.tensor(self.tokenize(self.texts[i])), self.labels[i]

train_loader = DataLoader(train_set, batch_size=32, shuffle=True, collate_fn=pad_batch)
valid_loader = DataLoader(valid_set, batch_size=64)
```

Texts have different lengths, and a tensor must be rectangular. So `collate_fn` fills short ones with a special token up to the longest **in the batch** and gives a **mask**: where there's real text and where it's filled. If the mask is forgotten, the model will learn on emptiness.

## The loop

```python
from torch import nn

model = Classifier(64, 32, 10).to(device)
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3)
loss_fn = nn.CrossEntropyLoss()

for epoch in range(10):
    model.train()
    for x, y in train_loader:
        x, y = x.to(device), y.to(device)
        loss = loss_fn(model(x), y)     # 1. forward and loss
        optimizer.zero_grad()           # 2. forget the old gradients
        loss.backward()                 # 3. new gradients
        optimizer.step()                # 4. a step

    model.eval()
    right = total = 0
    with torch.no_grad():
        for x, y in valid_loader:
            x, y = x.to(device), y.to(device)
            right += (model(x).argmax(dim=1) == y).sum().item()
            total += len(y)
    print(epoch, loss.item(), right / total)
```

Learn these four steps by heart: they're asked at interviews, and in them are most mistakes of beginners.

## The usual mistakes

| Mistake | What you see |
| --- | --- |
| no `zero_grad()` | the loss jumps or grows |
| no `model.eval()` at the check | a different result each time, worse than it is |
| no `torch.no_grad()` | the memory runs out during the check |
| softmax before `CrossEntropyLoss` | it learns, but slowly and weakly |
| `total += loss` without `.item()` | the memory grows with each step |
| the shapes `(32,)` and `(32, 1)` in MSE | the loss falls, the answers are the mean |
| the mean of the batch means | a small last batch distorts the metric |

The one before the last is especially sly. Broadcasting turned 32 errors into a table of 32 × 32:

```python
import numpy as np

y = np.array([1.0, 2.0, 3.0, 4.0])
good = np.array([[1.0], [2.0], [3.0], [4.0]])            # the network gives a column
print("wrong shape:", ((good - y) ** 2).mean(), ((good - y) ** 2).shape)
print("right shape:", ((good[:, 0] - y) ** 2).mean())
```

```text
wrong shape: 2.5 (4, 4)
right shape: 0.0
```

The answers are perfect, and the loss isn't zero. The network will "correct" this by answering with the mean each time.

## Overfit one batch

Before a long training take ten examples and train only on them. The loss must fall almost to zero in a minute. If it doesn't, the mistake is in the code: gradients don't get through, the labels are mixed up, the learning rate is wrong. This check saves whole days.

## Saving

```python
torch.save(model.state_dict(), "model.pt")

model = Classifier(64, 32, 10)
model.load_state_dict(torch.load("model.pt", map_location="cpu"))
model.eval()
```

Save the `state_dict`, and not the whole model: it doesn't depend on where the class was. During a long training also save the state of the optimizer and the number of the step, so as to continue after a crash. Keep the weights of the **best** epoch by validation and not of the last. Files in the format `safetensors` are safer than pickle when they're not your own.

## So as not to write it each time

`Trainer` from Hugging Face and the library Lightning hide the loop. They're convenient, but when something goes wrong, you'll have to know what's inside. For a first project write the loop yourself.

And fix the seed (`torch.manual_seed(0)`), though on a graphics card small differences between runs will remain anyway. So compare models by several runs.
