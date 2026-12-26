Хтось пропонує нову версію промпта. Вирішіть за числами, чи брати її.

**Перевірки.** Кожна функція повертає функцію `text -> bool`:

- `equals("refund")`: той самий текст, незалежно від регістру й пробілів по краях;
- `at_most(3)`: не більше трьох слів;
- `has_all("1042", "monday")`: містить усі частини, у будь-якому регістрі;
- `json_with("order")`: **об'єкт** JSON з усіма ключами. Усе інше — `False`, а не виняток.

**`grade(ask, prompt, cases, runs)`** викликає `ask(prompt, case.text)` `runs` разів для кожного випадку й повертає частку відповідей, що пройшли **всі** його перевірки.

**`chance(fixed, broken)`** — це критерій знаків. Якщо версії однаково хороші, кожен змінений випадок — підкидання монети. Для `n = fixed + broken` поверніть `2 · (C(n, 0) + … + C(n, min(fixed, broken))) / 2ⁿ`, але не більше 1.

**`compare(old, new, limit)`** робить `Report` із двох результатів. Якщо випадки різні, підніміть `ValueError("the versions were tested on different cases")`. Вердикт — перший, що підходить:

1. середнє не зросло: `keep the old one`;
2. `chance` більше за `limit`: `not enough data`;
3. щось зламалося: `better, but look at the broken cases`;
4. інакше: `take the new one`.

Погляньте на `v1 -> v3` у результаті: порівняно зі старою версією це покращення, але останнє правило, додане «про всяк випадок», зламало випадок, з яким `v2` впоралася.

## Очікуваний результат

```text
[True, True, False] [True, False] [True, False] [True, False, False, False]
chance: [1.0, 0.062, 0.125, 1.0, 1.0]
v1 -> v2: 25% -> 100%, fixed 9, broken [], chance 0.004: take the new one
v2 -> v3: 100% -> 92%, fixed 0, broken ['I want a refund'], chance 1.000: keep the old one
v1 -> v3: 25% -> 92%, fixed 9, broken ['I want a refund'], chance 0.021: better, but look at the broken cases
v2 -> v2: 100% -> 100%, fixed 0, broken [], chance 1.000: keep the old one
a shaky answer: {'shaky': 0.75}
one case fixed: not enough data
ValueError: the versions were tested on different cases
```
