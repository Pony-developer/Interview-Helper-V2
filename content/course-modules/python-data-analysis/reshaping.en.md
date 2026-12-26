The same data can lie in a table in different ways. For computers one of them is much better.

## Tidy data

In a **tidy** table:

- each **column** is one property;
- each **row** is one observation;
- each cell is one value.

People like **wide** tables, with years or products in the columns. For analysis they're inconvenient: the year is hidden in the name of a column, so you can't filter by it, group by it or put it on a chart.

## From wide to long: `melt`

```python
import pandas as pd

wide = pd.DataFrame({"city": ["Kyiv", "Lviv"], "2025": [120, 50], "2026": [150, 45]})
long = wide.melt(id_vars="city", var_name="year", value_name="users")
print(long)
print(long["year"].dtype, "->", long.astype({"year": "int64"})["year"].dtype)
```

```text
   city  year  users
0  Kyiv  2025    120
1  Lviv  2025     50
2  Kyiv  2026    150
3  Lviv  2026     45
str -> int64
```

- `id_vars` are the columns that stay;
- all the others are folded into two: the name (`var_name`) and the value (`value_name`).

The names of columns were text, so the year is text too: convert it.

## From long to wide: `pivot`

For a report or for a heat map do the opposite:

```python
import pandas as pd

long = pd.DataFrame({
    "city": ["Kyiv", "Kyiv", "Lviv", "Lviv", "Lviv"],
    "year": [2025, 2026, 2025, 2026, 2026],
    "users": [120, 150, 50, 40, 5],
})
try:
    long.pivot(index="city", columns="year", values="users")
except ValueError as error:
    print("pivot:", error)
print(long.pivot_table(index="city", columns="year", values="users", aggfunc="sum", margins=True))
```

```text
pivot: Index contains duplicate entries, cannot reshape
year  2025  2026  All
city                 
Kyiv   120   150  270
Lviv    50    45   95
All    170   195  365
```

- `pivot` only moves the values. If two of them claim one cell, it refuses, and that's useful: maybe you've found duplicates;
- `pivot_table` combines them with a function, by default the **mean**. Always write `aggfunc` explicitly;
- `margins=True` adds totals.

## Counting pairs

How often do two categories meet? `crosstab` answers, also in shares:

```python
import pandas as pd

plan = pd.Series(["free", "paid", "free", "paid", "free", "free"], name="plan")
left = pd.Series(["yes", "no", "yes", "no", "no", "yes"], name="left")
print(pd.crosstab(plan, left))
print(pd.crosstab(plan, left, normalize="index").round(2))
```

```text
left  no  yes
plan         
free   1    3
paid   2    0
left    no   yes
plan            
free  0.25  0.75
paid  1.00  0.00
```

With `normalize="index"` every row sums to 1: 75% of the free users have left, and none of the paid ones.

## Lists in cells

Data from APIs often has a list inside a cell. `explode` gives each element a row:

```python
import pandas as pd

docs = pd.DataFrame({"doc": ["a", "b"], "tags": [["sql", "python"], ["python"]]})
flat = docs.explode("tags")
print(flat)
print(flat["tags"].value_counts().to_dict())
```

```text
  doc    tags
0   a     sql
0   a  python
1   b  python
{'python': 2, 'sql': 1}
```

And nested dictionaries are unfolded by `pd.json_normalize(records)`: the key `{"user": {"id": 1}}` becomes the column `user.id`.

After `explode` a row is no longer a document but a pair of a document and a tag. If you now sum up the lengths of documents, some will be counted twice. Ask again: what is one row?
