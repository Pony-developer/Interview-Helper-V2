Five models have gone through a test of 200 cases. Choose the right one, and by calculation rather than by feeling.

The prices are invented: for real ones look at the provider's page. In `Model` they're per **million** tokens.

- `report(model, runs)`: the share of right answers, the average price of a request × 1000, and the 95th percentile of the time: sort the times and take the element number `ceil(0.95 * n)`, counting from 1;
- `full_cost(report, failure)`: the price of 1000 tasks if a person corrects every wrong answer for `failure`;
- `pareto(reports)`: leave out a model if there's another one that's **not worse** in all three properties and **better** in at least one. Keep the order. Two equal ones both stay;
- `pick(...)`: look through the models and write down why one doesn't fit; only the first reason counts:
  1. it lacks a feature from `needs`: `no images` (several in alphabetical order, separated by commas);
  2. quality below the needed one: `quality 0.80`;
  3. it's too slow: `p95 6.1 s`.

  Among the rest take the one with the smallest `full_cost`. If nothing is left, `ValueError("nothing fits: …")` with the dictionary of reasons;
- `cascade(...)`: `first` answers all the cases. Where `trusted` is false, the case goes to `second` as well: its answer counts, and the money and the time add up. The name is `small+large`.

Look at the result: the cascade is nearly as good as the large model, at a fraction of its price. What did it have to pay with?

## Expected output

```text
by hand: Report(name='quick', quality=0.5, cost=3.0, p95=9)
p95 of 1..40: 38
small          quality 75.0%, 1000 requests   0.50, p95  1.2 s, with failures 125.50
middle         quality 92.5%, 1000 requests   5.99, p95  2.5 s, with failures  43.49
large          quality 97.0%, 1000 requests  20.06, p95  5.1 s, with failures  35.06
old-large      quality 87.5%, 1000 requests  31.78, p95  7.7 s, with failures  94.28
own-server     quality 70.5%, 1000 requests   1.26, p95  3.9 s, with failures 148.76
worth considering: ['small', 'middle', 'large']
twins stay both: 2
{'failure': 0} -> small {}
{'failure': 0.5} -> large {}
{'failure': 0.02, 'quality': 0.85, 'p95': 4} -> middle {'small': 'quality 0.75', 'large': 'p95 5.1 s', 'old-large': 'p95 7.7 s', 'own-server': 'quality 0.70'}
{'failure': 0.5, 'needs': {'private'}} -> own-server {'small': 'no private', 'middle': 'no private', 'large': 'no private', 'old-large': 'no private'}
{'failure': 0.5, 'needs': {'private'}, 'quality': 0.9} -> ValueError: nothing fits: {'small': 'no private', 'middle': 'no private', 'large': 'no private', 'old-large': 'no private', 'own-server': 'quality 0.70'}
small+large    quality 95.5%, 1000 requests   5.43, p95  5.4 s, with failures  27.93
asked the large one: 50 times of 200
```
