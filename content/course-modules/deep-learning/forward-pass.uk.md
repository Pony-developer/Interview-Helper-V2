Напишіть мережу, яка обчислює відповіді: прямий прохід MLP на NumPy.

- `relu(z)` і `softmax(z)` (уздовж останньої осі). `np.exp(1000)` — це нескінченність, тож спершу відніміть максимум;
- `init(sizes, rng)`: список пар `(W, b)`. Ваги — `rng.normal(0, √(2 / n_in), (n_in, n_out))`, зсуви — нулі;
- `forward(layers, x)`: список усього, що трапилося дорогою: сам вхід, вихід кожного шару після ReLU, а наприкінці логіти **без** ReLU. Проміжні результати знадобляться для навчання;
- `predict(layers, x)`: імовірності класів;
- `count_parameters(sizes)`: скільки чисел у вагах і зсувах.

## Очікуваний результат

```text
[0.0, 0.0, 3.0]
[[0.5, 0.5], [1.0, 0.0]]
[[1.0, 2.0], [-1.0, 0.0]]
[[5.0, 0.0], [0.0, 2.0]]
[[5.5], [-5.5]]
parameters: 2410 109386
shapes: [((64, 32), (32,)), ((32, 10), (10,))]
spread of the weights: True | biases are zeros: True
logits: (200, 10) | some are negative: True
one row gives the same as in the batch: True
chances add up to 1: True | the winner is the same: True
```
