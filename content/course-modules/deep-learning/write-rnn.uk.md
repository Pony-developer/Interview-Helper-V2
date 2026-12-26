Напишіть два види пам'яті й подивіться, чому один коротший за другий.

- `rnn(x, W, U, b, h)`: на кожному кроці `h = tanh(x_t @ W + h @ U + b)`. Поверніть стани після кожного кроку, таблицю `(кроки, розмір)`;
- `influence(states, U)`: матриця, яка показує, як змінився б останній стан, якби трохи змінити стан перед першим кроком. Для одного кроку це `U * (1 − h²)`, де `h` — **новий** стан (похідна tanh); для кількох кроків матриці множать у порядку кроків. Перевірки порівнюють її з числовою похідною;
- `lstm_step(x, h, c, W, b)`: з'єднайте `x` та `h`, помножте на `W`, додайте `b` і поріжте на чотири рівні частини: forget, input, output, candidate. Далі

```text
c = σ(forget) · c + σ(input) · tanh(candidate)
h = σ(output) · tanh(c)
```

- `last_states(states, lengths)`: тексти в пакеті доповнено праворуч, тож останній стан читають не з кінця таблиці, а після останнього справжнього слова кожного.

## Очікуваний результат

```text
states: (6, 4) | the first one: True
it can go on from the middle: True
the order of words matters: True
influence of the start on the end: (4, 4) True
fades with the length: ['2e+00', '2e-01', '3e-05']
memory after 100 steps: [5.0, -3.0] | state: (2,)
one cell was rewritten, the other kept: [0.762, -3.0]
last real states: [[3.0, 4.0, 5.0], [21.0, 22.0, 23.0]]
```
