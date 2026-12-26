Write a gateway through which all the teams of the company go to models: with budgets, spare models, priorities and a log without texts.

`PRICES` are the prices of input and output for a million tokens. `ALIASES` are the names of tasks: for each there's a list of models, the main one is the first.

`Team(budget, aliases)` is the month's budget and the names it's allowed to use.

`Gateway(teams, providers, capacity)`: `providers[model](text, max_tokens)` returns `(answer, tokens_in, tokens_out)` or raises an exception; `capacity` is how many requests can be processed at once.

`cost(model, tokens_in, tokens_out)` returns the price.

`gateway.ask(team, alias, text, max_tokens, priority="normal")` returns the answer or raises `Refused` with a reason. Check in order:

1. no such team: `unknown team`;
2. the name isn't allowed to it: `not allowed: chat`;
3. **load**: `self.active` is how many requests are being processed now. `low` is allowed up to 50% of the capacity, `normal` up to 80%, `high` up to 100%. If `self.active` has **reached** the limit (`capacity * share`): `overloaded`;
4. **the reserve**: the greatest price among the models of this name, for `estimate(text)` tokens of input and `max_tokens` of output. If the spent + the reserved by others + this reserve is greater than the budget: `over the budget`;
5. ask the models in order. If one raised an exception, take the next. All have failed: `all models failed`.

For the time of the work the reserve is in `self.reserved[team]` and `self.active` is increased by one. After the end, **whatever it was like**, both are returned. After a success the real price is added to `self.spent[team]`.

Each call adds a dictionary to `self.log`: `team`, `alias`, `model` (`None` in case of a refusal), `cost`, `result` (`ok` or the reason of the refusal), `failed` (a list of models which failed), `text` is the **fingerprint** of the text: the first 8 characters of the SHA-256.

`gateway.warnings()` returns sorted names of teams which have spent at least 80% of the budget.

`gateway.report()` returns a dictionary: a team → `(requests, refusals, spent)`, with the sum rounded to 4 decimal places, by the alphabet, only those which are in the log.

## Expected output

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
