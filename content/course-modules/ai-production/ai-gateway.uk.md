Напишіть шлюз, через який до моделей ходять усі команди компанії: з бюджетами, запасними моделями, пріоритетами й журналом без текстів.

`PRICES` — ціни входу й виходу за мільйон токенів. `ALIASES` — назви завдань: для кожної є список моделей, основна перша.

`Team(budget, aliases)` — бюджет на місяць і назви, якими їй дозволено користуватися.

`Gateway(teams, providers, capacity)`: `providers[model](text, max_tokens)` повертає `(answer, tokens_in, tokens_out)` або кидає виняток; `capacity` — скільки запитів можна обробляти одночасно.

`cost(model, tokens_in, tokens_out)` повертає ціну.

`gateway.ask(team, alias, text, max_tokens, priority="normal")` повертає відповідь або кидає `Refused` із причиною. Перевіряйте по черзі:

1. немає такої команди: `unknown team`;
2. назва їй не дозволена: `not allowed: chat`;
3. **навантаження**: `self.active` — скільки запитів обробляється зараз. `low` дозволено до 50% місткості, `normal` до 80%, `high` до 100%. Якщо `self.active` **досяг** межі (`capacity * share`): `overloaded`;
4. **резерв**: найбільша ціна серед моделей цієї назви для `estimate(text)` вхідних токенів і `max_tokens` вихідних. Якщо витрачене + зарезервоване іншими + цей резерв більше за бюджет: `over the budget`;
5. питайте моделі по черзі. Якщо одна кинула виняток, беріть наступну. Не впоралася жодна: `all models failed`.

На час роботи резерв лежить у `self.reserved[team]`, а `self.active` збільшено на один. Після завершення, **хоч би яким воно було**, обидва повертаються. Після успіху справжня ціна додається до `self.spent[team]`.

Кожен виклик додає словник у `self.log`: `team`, `alias`, `model` (`None` у разі відмови), `cost`, `result` (`ok` або причина відмови), `failed` (список моделей, які не впоралися), `text` — **відбиток** тексту: перші 8 символів SHA-256.

`gateway.warnings()` повертає відсортовані назви команд, які витратили щонайменше 80% бюджету.

`gateway.report()` повертає словник: команда → `(requests, refusals, spent)`, суму округлено до 4 знаків, за абеткою, лише ті, що є в журналі.

## Очікуваний результат

```text
prices: 0.012 0.5
hello from big | refused: unknown team | refused: not allowed: chat
[{'team': 'support', 'alias': 'chat', 'model': 'big', 'cost': 0.008024, 'result': 'ok', 'failed': [], 'text': '71e0abd6'}] 0 {'support': 0.0}
--- the budget
['hello from big', 'hello from big', 'hello from big', 'hello from big', 'refused: over the budget', 'refused: over the budget', 'refused: over the budget', 'refused: over the budget'] []
a cheap one still fits: refund
{'support': 0.04803} {'support': (9, 4, 0.048)}
--- failures
hello from spare | ['big'] spare
refused: all models failed | ['big', 'spare'] 0 0.0 0.0
--- the load
4 {'low': 'refund', 'normal': 'refund', 'high': 'refund'}
5 {'low': 'refused: overloaded', 'normal': 'refund', 'high': 'refund'}
7 {'low': 'refused: overloaded', 'normal': 'refund', 'high': 'refund'}
8 {'low': 'refused: overloaded', 'normal': 'refused: overloaded', 'high': 'refund'}
9 {'low': 'refused: overloaded', 'normal': 'refused: overloaded', 'high': 'refund'}
10 {'low': 'refused: overloaded', 'normal': 'refused: overloaded', 'high': 'refused: overloaded'}
{'support': (18, 9, 0.0001)}
--- at the same time
ok [None, 'refused: over the budget'] 0.006 0.0
no texts in the log: True
```
