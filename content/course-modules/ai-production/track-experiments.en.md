Write a small tracker of experiments. It must answer three questions: what's the best, how do two runs differ, and hasn't this been tried already?

`fingerprint(value)` returns the first 8 characters of the SHA-256 of the JSON text of the value with sorted keys (`sort_keys=True`).

`with tracker.run(name, params, data, code) as run:` begins a run. Inside, `run.log(metric, value, step=None)` saves a metric. The run is a dictionary-like record in the list `tracker.runs` with the fields:

- `id`: `run-1`, `run-2`…, `name`, `params` (a **copy**, so that later changes of the dictionary don't affect it), `code`;
- `data`: the fingerprint of the data and not the data itself;
- `metrics`: the **last** logged value of each metric;
- `history`: `{metric: [(step, value), ...]}` only for the values with a step;
- `status`: `running`, after a successful end `finished`, and if there was an exception inside, `failed`; `error` is then the text of the exception. The exception itself must go further;
- `repeat_of`: the `id` of the first **finished** run with the same parameters, data and code, or `None`.

To make it simpler, `Run` is already described as a dataclass, so the fields are attributes.

`tracker.best(metric, data, lower=False)` returns the finished run with the best metric among those **with the same data** (`data` is the data itself). With `lower=True` the smallest is the best. If equal, the earlier one. No suitable ones: `None`.

`tracker.diff(a, b)` for two ids returns a dictionary of what differs: `{"depth": (6, 8), "code": ("a1", "b2")}`. Compare the parameters (a missing one is `None`), `code` and `data`. The keys are sorted: first the parameters by name, then `code`, then `data`.

`tracker.table(metric)` returns lines for all runs: `run-2 deeper trees: 4.1 (finished)`; without the metric there's a `-` in place of the number, and a repetition has ` = run-1` at the end.

## Expected output

```text
True 8 True
went further: the table didn't fit
run-1 trees: 4.6 (finished)
run-2 deeper trees: 4.1 (finished)
run-3 a big one: 5.0 (failed)
run-4 more data: 3.9 (finished)
run-5 once more: 4.6 (finished) = run-1
run-6 again too big: 4.1 (finished)
run-7 new code: 4.1 (finished)
run-1 {'depth': 6, 'seed': 7} finished None {'minutes': 4.6, 'rows': 2} {'minutes': [(1, 6.0), (2, 5.0), (3, 4.6)]}
run-2 {'depth': 8, 'seed': 7} finished None {'minutes': 4.1, 'rows': 2} {'minutes': [(1, 5.5), (2, 4.4), (3, 4.1)]}
run-3 {'depth': 30, 'seed': 7} failed the table didn't fit {'minutes': 5.0} {'minutes': [(1, 5.0)]}
the best: run-2 (deeper trees) | with more data: run-4 (more data)
the greatest: run-1 (trees) | no such metric: None | no such data: None
{'depth': (6, 8)} {}
{'loss': (None, 'mae'), 'seed': (7, None), 'code': ('a1', 'b2')} ['loss', 'seed', 'code', 'data']
```
