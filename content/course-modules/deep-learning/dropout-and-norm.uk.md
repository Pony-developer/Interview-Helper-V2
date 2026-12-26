Напишіть три шари, які роблять навчання стабільним, і функцію, що читає криві втрат.

- `Dropout.forward(x, training)`: у навчанні лишіть значення, де `rng.random(x.shape) >= p`, решту перетворіть на нулі, а результат поділіть на `1 − p`. У роботі поверніть `x` без змін;
- `layer_norm(x, gain, shift)`: кожен рядок окремо: відніміть його середнє, поділіть на `√(дисперсія + eps)`, потім помножте на `gain` і додайте `shift`;
- `BatchNorm.forward(x, training)`: кожен стовпець. У навчанні беріть середнє й дисперсію пакета та оновлюйте запам'ятовані: `нове = (1 − momentum) · старе + momentum · з пакета`. У роботі беріть запам'ятовані й нічого не змінюйте. (PyTorch запам'ятовує незміщену дисперсію; тут візьміть звичайну `var`.) Множника й зсуву в ньому тут немає;
- `diagnose(train, valid)`: за списками втрат, перша відповідь, що підходить:
  - `"broken"`: є `nan` або нескінченність;
  - `"not learning"`: останні навчальні втрати більші за 90% перших;
  - `"overfitting"`: останні валідаційні втрати більш ніж на 10% вищі за найкращі;
  - інакше `"fine"`.

## Очікуваний результат

```text
values: [0.0, 1.25] | share of zeros: 0.2 | the mean is kept: True
at work nothing changes: True
[[-1.225, 0.0, 1.225], [-1.225, 0.0, 1.225]]
gain and shift: [-1.225, 5.0, 2.449]
a row doesn't depend on the others: True
each column of a batch: True True
remembered means: True | spreads: True
one example at work: True | nothing is remembered: True
not learning
overfitting
fine
broken
```
