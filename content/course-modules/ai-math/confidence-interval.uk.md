Колега каже: «Наша точність 85%». З'ясуйте, чого варте це число.

- `normal_interval(share, n, z)`: пара `share − z·SE`, `share + z·SE`, де `SE = √(share·(1 − share)/n)`;
- `needed(share, margin, z)`: скільки прикладів досить для інтервалу `± margin`. Розв'яжіть ту саму формулу відносно n та округліть угору через `math.ceil`;
- `bootstrap_interval(values, statistic, rng, repeats, level)`: `repeats` разів візьміть вибірку того самого розміру з поверненням, `rng.choice(values, size=len(values))`, і обчисліть на ній `statistic`. Поверніть перцентилі, що відтинають однакові хвости: для рівня 0,95 це 2,5 і 97,5.

Перевірки не залежать від точного порядку ваших випадкових чисел.

Зверніть увагу на ціну точності: щоб перейти від ±3 пунктів до ±1, потрібно в 9 разів більше питань.

## Очікуваний результат

```text
100 questions: 0.78 - 0.92
1000 questions: 0.828 - 0.872
10000 questions: 0.843 - 0.857
questions for +-3 points: 545
questions for +-1 point: 4899
we know nothing about the share: 1068
bootstrap agrees with the formula: True
median: 1.36 | inside: True
true median is caught: True
a lower level is narrower: True
```
