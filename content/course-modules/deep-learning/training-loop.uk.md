У PyTorch немає `fit`. Цикл ви пишете самі, і він майже однаковий у всіх проєктах: від десяти рядків для цифр до навчання мовної моделі.

## Дані

**Dataset** знає, скільки є прикладів і як дістати один із них. **DataLoader** збирає їх у пакети, перемішує й завантажує паралельно:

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

Тексти мають різну довжину, а тензор мусить бути прямокутним. Тож `collate_fn` доповнює короткі спеціальним токеном до найдовшого **в пакеті** й дає **маску**: де справжній текст, а де доповнення. Якщо про маску забути, модель вчитиметься на порожнечі.

## Цикл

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

Вивчіть ці чотири кроки напам'ять: про них питають на співбесідах, і саме в них більшість помилок початківців.

## Звичні помилки

| Помилка | Що ви бачите |
| --- | --- |
| немає `zero_grad()` | втрати стрибають або ростуть |
| немає `model.eval()` під час перевірки | щоразу інший результат, гірший, ніж є насправді |
| немає `torch.no_grad()` | під час перевірки закінчується пам'ять |
| softmax перед `CrossEntropyLoss` | вчиться, але повільно й слабко |
| `total += loss` без `.item()` | пам'ять росте з кожним кроком |
| форми `(32,)` і `(32, 1)` у MSE | втрати падають, а відповіді — середнє |
| середнє від середніх за пакетами | малий останній пакет спотворює метрику |

Передостання особливо підступна. Broadcasting перетворив 32 помилки на таблицю 32 × 32:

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

Відповіді ідеальні, а втрати не нульові. Мережа «виправить» це, щоразу відповідаючи середнім.

## Перенавчіть на одному пакеті

Перед довгим навчанням візьміть десять прикладів і навчайте лише на них. Втрати мають за хвилину впасти майже до нуля. Якщо ні, помилка в коді: не проходять градієнти, переплутано мітки, неправильний темп навчання. Ця перевірка заощаджує цілі дні.

## Збереження

```python
torch.save(model.state_dict(), "model.pt")

model = Classifier(64, 32, 10)
model.load_state_dict(torch.load("model.pt", map_location="cpu"))
model.eval()
```

Зберігайте `state_dict`, а не всю модель: він не залежить від того, де лежав клас. Під час довгого навчання зберігайте ще й стан оптимізатора та номер кроку, щоб продовжити після збою. Лишайте ваги **найкращої** за валідацією епохи, а не останньої. Чужі файли безпечніші у форматі `safetensors`, ніж у pickle.

## Щоб не писати щоразу

`Trainer` від Hugging Face та бібліотека Lightning ховають цикл. Вони зручні, але, коли щось піде не так, доведеться знати, що всередині. Для першого проєкту напишіть цикл самі.

І зафіксуйте зерно (`torch.manual_seed(0)`), хоча на відеокарті невеликі відмінності між запусками однаково лишаться. Тож порівнюйте моделі за кількома запусками.
