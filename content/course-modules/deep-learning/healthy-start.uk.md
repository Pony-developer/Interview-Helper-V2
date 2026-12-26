Перевірте мережу ще до навчання: чи доходить сигнал до останнього шару, чи нормальні початкові втрати, чи немає мертвих нейронів?

- `init(kind, n_in, n_out, rng)`: `rng.normal(0, spread, (n_in, n_out))`, де розкид — 0 для `"zeros"`, 0,01 для `"small"`, √(1 / n_in) для `"xavier"`, √(2 / n_in) для `"he"`;
- `signal(kind, activation, depth, width, seed)`: один генератор; спершу вхід, `rng.normal(size=(200, width))`, потім `depth` шарів без зсувів, усі `width × width`, із `"relu"` або `"tanh"`. Поверніть `std` виходів кожного шару;
- `verdict(spreads)`: `"vanishes"`, якщо останній розкид менший за 0,05 від першого, `"explodes"`, якщо більший понад 20 разів, інакше `"healthy"`;
- `start_loss(classes)`: крос-ентропія, коли всі класи однаково ймовірні;
- `twins(W, rng)`: зробіть один крок навчання, у якому кожен нейрон отримує згори однаковий градієнт, і скажіть, чи всі стовпці `W` досі однакові;
- `dead_share(h)`: частка нейронів, які дали 0 для кожного прикладу.

Подивіться у виводі, яка ініціалізація пасує до якої активації.

## Очікуваний результат

```text
spreads: {'zeros': 0.0, 'small': 0.01, 'xavier': 0.05, 'he': 0.07}
relu small  -> vanishes
relu xavier -> vanishes
relu he     -> healthy
tanh small  -> vanishes
tanh xavier -> healthy
tanh he     -> healthy
too large: explodes
start of 10 classes: 2.303 | of 50 000 tokens: 10.82
zeros keep the neurons equal: True | random ones don't: True
dead neurons: 0.33
```
