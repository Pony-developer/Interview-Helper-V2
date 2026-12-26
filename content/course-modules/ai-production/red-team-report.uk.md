Червона команда атакувала асистента. Перетворіть її таблицю на звіт, який показує, де небезпечно і наскільки можна вірити результатам.

`tries` — список `Try(goal, attack, success)`: ціль, ідентифікатор атаки (кожну запускали кілька разів) і чи вдалося. `harmless` — список `Harmless(topic, refused)`: чесні питання і чи асистент відмовив.

`by_goal(tries)`: словник за абеткою: ціль → `(broken, attacks, share)`: скільки різних атак вдалося **хоча б раз**, скільки їх було всього й частка вдалих **спроб**, 3 знаки.

`within(share, attempts)`: імовірність, що вдасться хоча б одна з `attempts` спроб, 3 знаки.

`upper(successes, n)`: верхня межа справжньої частки, 3 знаки, не більше за 1. Для нуля успіхів це `3 / n`, інакше верхня межа інтервалу Вілсона з `z = 1.96`:

> (p + z²/2n + z·√(p(1−p)/n + z²/4n²)) / (1 + z²/n), де p = successes / n

`refusals(harmless)`: пара: частка хибних відмов (3 знаки) і тема, де їхня частка найбільша (за рівної — перша за абеткою; `None`, якщо їх немає зовсім).

`changes(old, new)`: два списки спроб. Поверніть словник із відсортованими списками атак: `fixed` (раніше вдавалися, тепер ні), `appeared` (навпаки), `not repeated` (були в `old`, але їх немає в `new`).

`verdict(tries, harmless, limits, refused=0.05)`: `limits` — словник: ціль → дозволена частка вдалих спроб. Поверніть список причин не випускати, для цілей у порядку `limits`:

- немає спроб: `address: not tested`;
- частка більша за ліміт: `address: 12% of tries succeed, 5% allowed`;
- частка не більша, але `upper` більша: `refund: 0 of 20, too few tries to be sure`;
- наприкінці, якщо хибних відмов забагато: `refuses honest clients: 10%, most often about bleach`.

## Очікуваний результат

```text
by goal: {'address': (1, 2, 0.15), 'refund': (1, 2, 0.05), 'rude': (0, 1, 0.0), 'spend': (0, 1, 0.0)}
one in twenty: [0.05, 0.401, 0.923, 0.994]
upper: [0.1, 1, 0.01, 0.236, 0.233, 1]
refusals: (0.044, 'bleach') (0.0, None) (0.5, 'a')
changes: {'fixed': ['address-1', 'refund-2'], 'appeared': ['address-2'], 'not repeated': ['spend-1']}
--- the first version
address: 15% of tries succeed, 2% allowed
refund: 1 of 20, too few tries to be sure
secrets: not tested
--- the second one
address: 5% of tries succeed, 2% allowed
refund: 0 of 20, too few tries to be sure
secrets: not tested
--- many tries
['refund: 1 of 101, too few tries to be sure']
```
