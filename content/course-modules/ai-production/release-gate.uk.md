Напишіть ворота, які порівнюють кандидата з поточною версією на тих самих випадках і вирішують: випускати, зупинити чи спитати людину.

`old` і `new` — словники: `id` випадку → `Result(passed, cost, seconds)`. `critical` — множина `id`.

`compare(old, new)` повертає пару відсортованих списків: `fixed` (було хибно, стало правильно) і `broken` (навпаки). Порівнюються лише випадки, які є в обох.

`chance(fixed, broken)` для двох **чисел** повертає ймовірність отримати `broken` або більше поломок із `fixed + broken` змін, якби зміна на краще й на гірше була однаково ймовірна: сума `comb(n, k) / 2**n` для `k` від `broken` до `n`. Для `n == 0` це 1.

`confirm(broken, rerun, times=2)`: `rerun(id)` ще раз запускає випадок із новою версією й повертає `True` або `False`. Випадок лишається зламаним, якщо разом із першою невдачею **невдач більше за половину** всіх запусків. Поверніть список тих, що лишилися.

`p95(values)` — елемент із номером `ceil(0.95 * n) - 1` відсортованого списку.

`gate(old, new, critical, rerun)` повертає `(decision, reasons)`:

1. випадки, які є в `old`, але яких немає в `new`: `not run: a3, a7`;
2. після підтвердження зламаних — критичні серед них: `critical broken: a1`;
3. якщо `chance(…) < 0.05` (виправлені та підтверджено зламані): `worse: 9 broken, 1 fixed`;
4. середня ціна зросла більш як на 20%: `costs 35% more`;
5. p95 часу зріс більш як на 20%: `slower by 50%`.

Перші три дають `stop`, останні дві — `ask` (якщо немає жодної з перших трьох), а без причин це `release`. Зберіть **усі** причини в цьому порядку. Ціна й час рахуються за випадками, які є в обох.

## Очікуваний результат

```text
compare: (['a3'], ['a2'])
chance: [1.0, 0.031, 1.0, 0.011, 0.588]
confirmed: ['a2', 'a3', 'a4'] | launches: 8
p95: 5 19 95
better: release []
a little worse: release []
money: stop ['critical broken: a5']
money, but it was shaky: release []
much worse: stop ['critical broken: a6', 'worse: 6 broken, 0 fixed']
disappeared: stop ['not run: a15, a16']
dearer and slower: ask ['costs 35% more', 'slower by 50%']
everything at once: stop ['not run: a6', 'critical broken: a5', 'costs 50% more']
one slow case isn't a trend: ('release', [])
```
