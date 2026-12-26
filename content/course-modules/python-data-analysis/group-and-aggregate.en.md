"How much does each region sell?", "What's the average rating of each model?" Every question with the word **each** is a grouping. It has three steps: split the rows into groups, compute something in each one, and combine the results.

```python
import pandas as pd

calls = pd.DataFrame({
    "model": ["small", "large", "small", "small", "large"],
    "tokens": [100, 900, 150, 50, 700],
    "ok": [True, True, False, True, True],
})
print(calls.groupby("model")["tokens"].sum())
```

```text
model
large    1600
small     300
Name: tokens, dtype: int64
```

The names of the groups became the index. With `as_index=False` they stay an ordinary column, which is usually more convenient.

## Several numbers at once

`agg` with names gives a ready report. Each line says: the new name = (the column, the function).

```python
import pandas as pd

calls = pd.DataFrame({
    "model": ["small", "large", "small", "small", "large"],
    "tokens": [100, 900, 150, 50, 700],
    "ok": [True, True, False, True, True],
})
report = calls.groupby("model", as_index=False).agg(
    calls=("tokens", "size"),
    total=("tokens", "sum"),
    median=("tokens", "median"),
    success=("ok", "mean"),
)
print(report.round(2))
```

```text
   model  calls  total  median  success
0  large      2   1600   800.0     1.00
1  small      3    300   100.0     0.67
```

Useful functions: `size` (rows), `count` (filled values), `nunique` (different values), `sum`, `mean`, `median`, `min`, `max`, `std`, `first`, or your own function of a Series, for example `lambda s: s.quantile(0.95)`. Your own ones are slower.

Remember that the mean of `True` and `False` is a share.

## A result for every row

Sometimes you need the group's number **next to each row**: the share of the total, the difference from the group's mean. `transform` returns a column of the same length:

```python
import pandas as pd

df = pd.DataFrame({"team": ["a", "a", "b", "b"], "player": ["x", "y", "z", "w"], "points": [30, 10, 5, 15]})
total = df.groupby("team")["points"].transform("sum")
print(df.assign(share=df["points"] / total, rank=df.groupby("team")["points"].rank(ascending=False)))
```

```text
  team player  points  share  rank
0    a      x      30   0.75   1.0
1    a      y      10   0.25   2.0
2    b      z       5   0.25   2.0
3    b      w      15   0.75   1.0
```

## The best in each group

Sort, and take the first rows of each group:

```python
import pandas as pd

df = pd.DataFrame({"team": ["a", "a", "a", "b", "b"], "player": ["x", "y", "v", "z", "w"], "points": [30, 10, 20, 5, 15]})
print(df.sort_values("points", ascending=False).groupby("team").head(1))
print(df.loc[df.groupby("team")["points"].idxmax(), "player"].tolist())
```

```text
  team player  points
0    a      x      30
4    b      w      15
['x', 'w']
```

## Traps

```python
import pandas as pd

df = pd.DataFrame({"city": ["Kyiv", "Lviv", None, "Kyiv"], "amount": [10, 20, 100, 30]})
print("whole sum:", df["amount"].sum(), "| over groups:", df.groupby("city")["amount"].sum().sum())
print(df.groupby("city", dropna=False)["amount"].sum())
```

```text
whole sum: 160 | over groups: 60
city
Kyiv     40
Lviv     20
NaN     100
Name: amount, dtype: int64
```

- **Missing keys disappear.** 100 of 160 are gone without a word. Use `dropna=False`, or fill the key beforehand.
- **The mean of means isn't the mean.** A group of 10 rows and a group of 10,000 rows would count equally. Add up the sums and the counts, and only then divide.
- **Small groups are noisy.** The highest and the lowest averages are nearly always found in groups of two or three rows. Show the size of the group next to the average.
- **Several keys** give a multi-level index. `as_index=False` or `reset_index()` brings back an ordinary table.
