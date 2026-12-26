Напишіть LoRA: заморожену матрицю й малу поправку до неї, яка навчається.

- `LoRA(W, rank, alpha, rng)`: `A` — `rng.normal(0, 1 / √rank, (inputs, rank))`, `B` — нулі `(rank, outputs)`;
- `forward(x)`: `x @ W + x @ A @ B · alpha / rank`;
- `backward(g)`: за градієнтом виходу `g` порахуйте `self.dA` та `self.dB`. Градієнта для `W` рахувати не треба: вона заморожена. Саме тут і заощаджують пам'ять. Підказка про форми: `dA` така сама, як `A`;
- `merged()`: одна матриця замість трьох, не змінюючи `W`;
- `tune(layer, X, Y, steps, lr)`: градієнтний спуск на всіх даних одразу. Функція втрат — середнє квадратів помилок за всіма числами;
- `lora_size(n_in, n_out, rank)`: скільки чисел навчається;
- `training_memory_gb(parameters, method, trained)`: приблизна оцінка пам'яті за правилами з коментаря.

У перевірках нова задача відрізняється від старої матрицею рангу 2, і поправка рангу 3 вивчає її повністю.

## Очікуваний результат

```text
shapes: (12, 3) (3, 10) | at the start nothing changes: True
the correction works: True
gradients: True True
steps: 400 | the loss fell more than 1000 times: True
the main weights are untouched: True
merged gives the same: (12, 10) True
the rank of the correction: 2
numbers to train in one layer 4096 × 4096: 65536 = 0.39%
full   7 billion: 112.0 GB
lora   7 billion: 14.3 GB
qlora  7 billion: 3.8 GB
```
