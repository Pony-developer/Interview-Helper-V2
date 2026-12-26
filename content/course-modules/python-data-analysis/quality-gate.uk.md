Напишіть заставу, яку мають пройти нові дані, перш ніж потрапити у звіти й моделі. `Rule` має назву, рівень і функцію `broken`, яка бере таблицю й повертає `True` для рядків, що порушують правило.

- `check(df, rules)`: звіт зі стовпцями `rule`, `level`, `failed` (скільки рядків порушує правило) та `share` (їхня частка серед усіх рядків, округлена до 2 знаків), у порядку правил;
- `passed(report)`: `True`, якщо не порушено жодного правила рівня `"error"`. Попередження не важать;
- `split_rows(df, rules)`: пара таблиць. У першій рядки без помилок. У другій — рядки з помилками та стовпець `reasons`: назви порушених правил рівня `"error"`, з'єднані через `"; "`, у порядку правил;
- `drift(old, new, borders)`: PSI з лекції, округлений до 3 знаків. Проміжки задають межі `−∞`, `borders`, `+∞`: `np.histogram` приймає `-np.inf` та `np.inf`. Частки, менші за 0,001, замініть на 0,001, щоб не ділити на нуль.

Чому правило записано як `~(df["amount"] > 0)`, а не `df["amount"] <= 0`? Бо пропуск теж має його порушувати.

## Очікуваний результат

```text
                 rule    level  failed  share
0        id is unique    error       0    0.0
1  amount is positive    error       0    0.0
2        known status  warning       0    0.0
3      email is given  warning       0    0.0
                 rule    level  failed  share
0        id is unique    error       1   0.25
1  amount is positive    error       2   0.50
2        known status  warning       1   0.25
3      email is given  warning       2   0.50
passed: True False
accepted ids: [1]
   id             reasons
1   2  amount is positive
2   2        id is unique
3   4  amount is positive
same data: 0.0
small change: 0.063
another world: 1.126
```
