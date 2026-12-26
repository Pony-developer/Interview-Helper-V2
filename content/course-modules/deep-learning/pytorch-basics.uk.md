**PyTorch** — це NumPy із двома додатками: він рахує на відеокартах і сам знаходить градієнти. Більшість моделей, які вам трапляться, написано на ньому, зокрема й ті, що на Hugging Face.

> PyTorch завеликий, щоб запускати його в браузері, тож практики цього курсу — на NumPy й повторюють його будову. Приклади на PyTorch можна запустити на власному комп'ютері (`pip install torch`) або в Google Colab, де безкоштовно доступна відеокарта.

## Тензори

Тензор — це масив чисел. Майже все як у NumPy:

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

За чим стежити:

- **Тип.** За замовчуванням дійсні числа — `float32`, а не `float64`, як у NumPy. Номери класів мають бути цілими (`long`).
- **Пристрій.** Дані й модель мають бути в одному місці:

```python
device = "cuda" if torch.cuda.is_available() else "mps" if torch.backends.mps.is_available() else "cpu"
x = x.to(device)
model = model.to(device)
```

## Autograd

Тензор із `requires_grad=True` пам'ятає, що з ним робили. `backward()` проходить історію у зворотному порядку й кладе похідні в `.grad`:

```python
w = torch.tensor(3.0, requires_grad=True)
loss = (w * 2 - 10) ** 2    # (6 − 10)² = 16
loss.backward()
w.grad                      # tensor(-16.): 2 · (−4) · 2
```

Три речі, які варто пам'ятати:

1. Градієнти **накопичуються**. Наступний `backward()` додасть до `.grad`, тож перед кожним кроком їх очищають.
2. Коли градієнти не потрібні, вимкніть запис: `with torch.no_grad():`. Це заощаджує пам'ять і час.
3. `.detach()` відрізає тензор від історії, `.item()` дає звичайне число Python.

## Модулі

Мережу описують класом. У `__init__` — шари, у `forward` — шлях крізь них:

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

`backward` не пишуть: autograd виводить його з `forward`. І в тому, як модуль знаходить свої ваги, немає магії: він просто переглядає власні атрибути. Ви напишете це самі в практиці.

Що вміє модуль:

| | |
| --- | --- |
| `model.parameters()` | усі ваги, для оптимізатора |
| `model.to(device)` | перенести їх на відеокарту |
| `model.train()`, `model.eval()` | режим навчання або роботи |
| `model.state_dict()` | словник «назва → числа», для збереження |

Модулі вкладають у модулі: блок із кількох шарів, мережу з кількох блоків. Це видно з назв у `state_dict`: `layers.0.attention.query.weight`. Коли побачите такі назви у файлі мовної моделі, знатимете, що це звичайна вкладена структура.

## Ще раз про форми

```python
x.unsqueeze(0)              # add an axis: (64,) -> (1, 64), a batch of one example
x.squeeze(0)                # remove it
x.permute(0, 2, 1)          # change the order of the axes
x.view(5, -1)               # another shape of the same memory
```

Один приклад без осі пакета — найчастіша помилка, коли користуються готовою моделлю. А broadcasting працює мовчки: `(5,) − (5, 1)` — це не помилка, а матриця 5 × 5. Якщо втрати дивні, спершу виведіть форми.
