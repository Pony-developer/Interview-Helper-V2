Перед довгим навчанням корисно порахувати мережу на папері: які виходять форми, скільки параметрів і наскільки далеко бачить нейрон.

- `plan(layers, shape)`: для кожного шару трійка (шар, форма виходу, кількість параметрів);
  - `("conv", channels, kernel, stride, padding)`: нова сторона — `(n + 2 · padding − kernel) // stride + 1`, параметри — ваги й один зсув на кожен новий канал;
  - `("pool", size)`: сторони діляться на `size` з округленням униз;
  - `("flatten",)`: картинка перетворюється на рядок чисел;
  - `("linear", outputs)`: ваги й зсуви;
  - якщо сторона виходить меншою за 1: `ValueError("layer 1: the picture is too small")`; лінійний шар одразу після картинки: `ValueError("layer 1: flatten first")`. Шари рахують від 0;
- `receptive_field(layers)`: скільки пікселів у рядку впливає на одне число виходу. Почніть із `field = step = 1`; для кожного шару `field += (kernel − 1) · step`, потім `step *= stride`. Для пулінгу його розмір — і ядро, і stride.

Перша мережа в перевірках — LeNet, що читала цифри на чеках у дев'яностих. Подивіться, у яких шарах більшість її параметрів.

## Очікуваний результат

```text
conv    (6, 28, 28)       156
pool    (6, 14, 14)         0
conv    (16, 10, 10)     2416
pool    (16, 5, 5)          0
flatten (400,)              0
linear  (120,)          48120
linear  (84,)           10164
linear  (10,)             850
total: 61706
one linear layer 224 × 224 × 3 -> 1000: 150529000
receptive field of LeNet: 16
three layers 3 × 3 see as much as one 7 × 7: 7 7
and need fewer parameters: 110784 < 200768
strides see farther: 31
ValueError: layer 1: the picture is too small
ValueError: layer 1: flatten first
```
