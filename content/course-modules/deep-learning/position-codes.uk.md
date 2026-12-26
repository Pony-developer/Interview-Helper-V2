Увага не бачить порядку слів. Перевірте це й виправте двома способами: кодами першого трансформера та обертанням, яким користуються сучасні моделі.

- `sinusoidal(n, size)`: таблиця `(n, size)`. Для пари стовпців номер `i` кут — `position / 10000^(2i / size)`; стовпець `2i` отримує його синус, стовпець `2i + 1` — косинус;
- `sees_order(f, x, rng)`: візьміть `order = rng.permutation(len(x))` і порівняйте `f(x[order])` з `f(x)[order]`. Якщо вони рівні, `f` не бачить порядку: поверніть `False`, інакше `True`;
- `rope(x, positions)`: у рядку на позиції `p` кожна пара чисел `(a, b)` = `(x[2i], x[2i + 1])` повертається на кут `p / 10000^(2i / size)`:

```text
a, b → a · cos − b · sin,  a · sin + b · cos
```

Попереду може бути будь-яка кількість осей (тексти, голови); `positions` стосується передостанньої осі.

Найважливіша перевірка — про відстань: після обертання добуток запиту й ключа на позиціях 3 і 5 такий самий, як на 103 і 105.

## Очікуваний результат

```text
[[0.0, 1.0, 0.0, 1.0, 0.0, 1.0, 0.0, 1.0], [0.84, 0.54, 0.1, 1.0, 0.01, 1.0, 0.0, 1.0], [0.91, -0.42, 0.2, 0.98, 0.02, 1.0, 0.0, 1.0]]
shape: (50, 8) | all positions differ: True
the most similar is itself: True | only the distance matters: True
plain attention sees the order: False | with codes: True
the lengths stay: True | position 0 stays: True
a quarter turn of the fastest pair: [[0.0, 1.0, 1.0, 0.016]]
only the distance matters: True | and it does matter: True
works for heads: True
```
