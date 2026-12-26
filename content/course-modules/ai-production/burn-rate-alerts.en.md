Write alerts that count how fast the error budget is burning, and compare them with the naive rule.

`minutes` is a list of pairs `(total, bad)` for each minute. `slo` is the promised share of good requests, for example 0.99.

`burn(minutes, now, window, slo)` is the speed of burning over the last `window` minutes **including** the minute `now` (at the beginning, over as many as there are): the share of bad ones divided by `1 - slo`. No requests: 0.

`RULES` is a list of `Rule(kind, long, short, speed)`, the most serious first.

`firing(minutes, now, rules, slo)` returns the `kind` of the first rule for which **both** windows burn at a speed of at least `speed` and the long one has at least `MINIMUM` requests, or `None`.

`watch(minutes, rules, slo)` goes through all the minutes and returns a list of events `(minute, kind)`, only when the state changes. A return to calm is `(minute, "ok")`. At the beginning everything's calm.

`naive(minutes, limit)`: how many times the rule "the share of bad ones in a minute is greater than `limit`" would call: the number of minutes in which it fires and in the previous one it didn't.

`budget_left(minutes, slo)`: which share of the budget is left over the whole period: `1 - bad / (total * (1 - slo))`. It may be negative. No requests: 1.

`days_left(minutes, slo, period=30)`: for how many days what's left of the budget **of the whole period** will last if things go on as during the last day (1440 minutes). The budget of the period is `period * daily * (1 - slo)`, where `daily` is the average number of requests a day over all the minutes. The bad ones of the last day are counted from the last 1440 minutes; if there are none, return `None`. Not less than 0, rounded to 1 decimal place.

To keep it quick, first make cumulative sums (`itertools.accumulate`), or simply count the sum of a slice: in the checks there are up to 4,320 minutes.

## Expected output

```text
burn: [20.0, 20.0, 12.5, 0.0, 0.0]
naive: 2 2
budget: 0.5 -1.0 1
an ordinary day: naive 3 calls; [] | left of the day's budget: 70%
a collapse at 12:00 for 20 minutes: naive 4 calls; [(733, 'page'), (743, 'ticket'), (855, 'ok')] | left of the day's budget: -52%
a slow fire since 9:00: naive 160 calls; [(620, 'ticket'), (810, 'page')] | left of the day's budget: -600%
a little worse all day: naive 242 calls; [(84, 'ticket'), (115, 'ok'), (162, 'ticket')] | left of the day's budget: -298%
two bad minutes: naive 4 calls; [] | left of the day's budget: 62%
three days: [(3880, 'ticket')] 4.8
calm: None | over: 0
```
