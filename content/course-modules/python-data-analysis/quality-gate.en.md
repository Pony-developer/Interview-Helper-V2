Write a gate that new data has to pass before it gets into reports and models. A `Rule` has a name, a level and a function `broken`, which takes a table and returns `True` for the rows that break the rule.

- `check(df, rules)`: a report with the columns `rule`, `level`, `failed` (how many rows break the rule) and `share` (their share among all rows, rounded to 2 digits), in the order of the rules;
- `passed(report)`: `True` if none of the rules with the level `"error"` is broken. Warnings don't matter;
- `split_rows(df, rules)`: a pair of tables. In the first are rows without errors. In the second are rows with errors and the column `reasons`: the names of the broken rules of the level `"error"`, joined by `"; "`, in the order of the rules;
- `drift(old, new, borders)`: the PSI from the lecture, rounded to 3 digits. The intervals are given by the edges `−∞`, `borders`, `+∞`: `np.histogram` accepts `-np.inf` and `np.inf`. Replace shares below 0.001 with 0.001, so as not to divide by zero.

Why is the rule written `~(df["amount"] > 0)` and not `df["amount"] <= 0`? Because a gap must break it too.

## Expected output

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
