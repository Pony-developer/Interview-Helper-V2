Write a report which explains where the money goes and why the bill has grown.

`log` is a list of dictionaries: `day` (a number), `feature`, `question` (the identifier of the client's question; there may be several requests for one), `model`, `input` (all the input tokens), `cached` (how many of them came from the cache), `output`, `solved` (whether the question was solved by this request).

`cost(line)`: `PRICES[model]` is the price of input and output for a million; cached tokens cost 0.1 of the price of input.

`by(log, key)`: a dictionary: a value of the key → `(sum, share of all)`, by decreasing sum; the sum is rounded to 2 decimal places, the share to 2.

`per_solved(log, feature)`: the price of **all** the requests of the feature divided by the number of different solved questions, 3 decimal places. None solved: `None`.

`saved(log)`: how much the cache has saved: the difference between the full price and the real one, 2 decimal places.

`why(before, after)`: two logs. Return a dictionary with three numbers rounded to 2 decimal places:

- `change`: the change of the sum;
- `volume`: what the change would be if only the number of requests had changed: `(n2 - n1) * p1`, where `p` is the average price of a request;
- `price`: the rest: `(p2 - p1) * n2`.

`anomalies(log, times=2)`: list the days when the sum was more than `times` times greater than the **median** of the previous days (at least 3 of them are needed; at most the last 7 are taken; the days are those which are in the log, in order). For each return `(day, how many times, feature)`: how many times is rounded to 1 decimal place, and the feature is the one whose sum on this day exceeds **its own** median over the same days the most (a day without the feature is 0).

`forecast(log, days)`: the sum for the month: the average per day over the **last 7** days of the log, multiplied by `days`, 2 decimal places. The days with anomalies aren't counted.

## Expected output

```text
one request: 0.018 0.0108
per solved: 0.054 None
by feature: {'chat': (4.75, 0.81), 'agent': (0.92, 0.16), 'sort': (0.18, 0.03)}
by model: {'big': (5.68, 0.97), 'small': (0.18, 0.03)}
chat, per solved: 0.022 | the cache saved: 4.3
--- why has the bill grown?
more clients:    {'change': 4.99, 'volume': 3.07, 'price': 1.92}
a broken cache:  {'change': 3.17, 'volume': 0.0, 'price': 3.17}
a longer prompt: {'change': 10.56, 'volume': 0.0, 'price': 10.56}
--- anomalies
[(11, 8.8, 'agent')] | calm: [] | too early: []
the forecast: 26.03 | without the anomaly: 26.37
```
