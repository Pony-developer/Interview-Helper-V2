The assistant of the delivery service has been run on a set of cases, each of them several times. Write a report that doesn't hide weak groups behind an average.

`results` is a list of dictionaries: `{"id": "a1", "topic": "allergies", "lang": "uk", "passed": [True, False, True]}`, where `passed` are the results of several launches of the same case.

`score(result)` returns `True` if **more than half** of the launches are successful: this is how a case is counted everywhere below.

`wilson(good, n)` returns the interval as a pair (the formula is in the lecture, `z=1.96`). For `n == 0` it's `(0.0, 1.0)`.

`slices(results, label)` returns a dictionary: the value of the label → `(good, n)`, in the order of the alphabet.

`verdict(good, n, target)` returns a word:

- `ok`: the lower end of the interval is no lower than `target`;
- `bad`: the upper end is lower than `target`;
- `unclear`: the target is inside the interval, so there isn't enough data.

`report(results, label, target)` returns lines like `allergies: 1/4 = 25%, from 5% to 70%: bad`, with the worst share first, and if equal, by name.

`real_quality(results, traffic)` is the quality that clients see: the share for each topic weighed by its share in `traffic` (a dictionary: a topic → the number of real requests). If there are topics in the traffic that aren't in the set, they aren't counted, but the second element of the result is their share of all requests: `(0.93, 0.05)`. If nothing is covered, the first is `None`. Don't round.

`shaky(results)` returns the `id` of the cases which sometimes pass and sometimes don't, in the original order.

## Expected output

```text
more than half: [True, True, False, False, False]
intervals: [(0.6, 0.98), (0.83, 0.94), (0.0, 0.43), (0.57, 1.0), (0.0, 1.0)]
verdicts: unclear ok bad unclear
{'address': (9, 10), 'allergies': (1, 12), 'order': (56, 60), 'payment': (0, 1)}
--- by topic, the target is 85%
payment: 0/1 = 0%, from 0% to 79%: bad
allergies: 1/12 = 8%, from 1% to 35%: bad
address: 9/10 = 90%, from 60% to 98%: unclear
order: 56/60 = 93%, from 84% to 97%: unclear
--- by lang, the target is 85%
en: 19/32 = 59%, from 42% to 74%: bad
uk: 47/51 = 92%, from 81% to 97%: unclear
--- on average: 66/83 = 80%
what clients see: (0.905, 0.0)
a new topic: (0.812, 0.3)
nothing in common: (None, 1.0)
shaky: ['o56', 'o57', 'o58', 'o59', 'd0', 'd4'] 19
```
