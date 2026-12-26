Data rarely lies in one table. Orders are in one, customers in another, products in a third. They're joined by a **key**: a column that both have.

```python
import pandas as pd

orders = pd.DataFrame({"order": [1, 2, 3], "customer": [10, 20, 99], "amount": [50, 70, 30]})
customers = pd.DataFrame({"customer": [10, 20, 30], "name": ["Anna", "Ivan", "Olha"]})

for how in ("inner", "left", "outer"):
    print(how)
    print(orders.merge(customers, on="customer", how=how))
```

```text
inner
   order  customer  amount  name
0      1        10      50  Anna
1      2        20      70  Ivan
left
   order  customer  amount  name
0      1        10      50  Anna
1      2        20      70  Ivan
2      3        99      30   NaN
outer
   order  customer  amount  name
0    1.0        10    50.0  Anna
1    2.0        20    70.0  Ivan
2    NaN        30     NaN  Olha
3    3.0        99    30.0   NaN
```

| `how` | What remains |
| --- | --- |
| `inner` (the default) | only rows that have a pair |
| `left` | all rows of the left table |
| `right` | all rows of the right one |
| `outer` | all rows of both |

The default `inner` has quietly lost an order for 30. For analysis `left` is usually safer: the main table stays whole, and missing pairs are visible. If the keys have different names, write `left_on="customer_id", right_on="id"`.

## The main trap: rows multiply

What if a key occurs several times on the right? Every match makes a row:

```python
import pandas as pd

orders = pd.DataFrame({"order": [1, 2], "amount": [100, 50]})
items = pd.DataFrame({"order": [1, 1, 1, 2], "product": ["pen", "ink", "pad", "pen"]})

joined = orders.merge(items, on="order")
print(joined)
print("true revenue:", orders["amount"].sum(), "| after the join:", joined["amount"].sum())
```

```text
   order  amount product
0      1     100     pen
1      1     100     ink
2      1     100     pad
3      2      50     pen
true revenue: 150 | after the join: 350
```

The sum has more than doubled, and nothing complained. This is the most expensive mistake in analytics, and it happens in SQL just the same. There are two protections.

**Say what you expect.** `validate` checks the keys:

```python
import pandas as pd

orders = pd.DataFrame({"order": [1, 2], "customer": [10, 20]})
customers = pd.DataFrame({"customer": [10, 10, 20], "name": ["Anna", "Anna K.", "Ivan"]})
try:
    orders.merge(customers, on="customer", how="left", validate="many_to_one")
except pd.errors.MergeError as error:
    print("MergeError:", str(error).split("\n")[0])
```

```text
MergeError: Merge keys are not unique in right dataset; not a many-to-one merge
```

`many_to_one` means "each key occurs at most once on the right". There are also `one_to_one` and `one_to_many`.

**Aggregate before joining.** If you need the number of items in an order, count them first, and then join one row to one row.

And always compare `len` before and after.

## What didn't match

`indicator=True` adds a column that tells where the row came from:

```python
import pandas as pd

a = pd.DataFrame({"key": ["x", "y", "z"]})
b = pd.DataFrame({"key": ["y", "z", "w"]})
both = a.merge(b, on="key", how="outer", indicator=True)
print(both)
print(both["_merge"].value_counts().to_dict())
```

```text
  key      _merge
0   w  right_only
1   x   left_only
2   y        both
3   z        both
{'both': 2, 'left_only': 1, 'right_only': 1}
```

If too many rows have no pair, the reason is nearly always the keys themselves: spaces, letter case, `"001"` against `1`, a Cyrillic "А" instead of a Latin "A". Clean the keys on both sides before joining.

## One value: `map`

To add a single column from a "key → value" table, `map` is shorter, and it can't multiply rows:

```python
import pandas as pd

orders = pd.DataFrame({"order": [1, 2, 3], "country": ["UA", "PL", "XX"]})
names = pd.Series({"UA": "Ukraine", "PL": "Poland"})
print(orders.assign(country=orders["country"].map(names).fillna("other")))
```

```text
   order  country
0      1  Ukraine
1      2   Poland
2      3    other
```

## One below another: `concat`

Tables with the same columns, such as files for different months, are put one below another:

```python
import pandas as pd

months = {"jan": pd.DataFrame({"id": [1, 2], "sum": [5, 6]}), "feb": pd.DataFrame({"id": [3], "total": [7]})}
print(pd.concat(months, names=["month"]).reset_index(level="month"))
```

```text
  month  id  sum  total
0   jan   1  5.0    NaN
1   jan   2  6.0    NaN
0   feb   3  NaN    7.0
```

Look: in February the column was renamed, so instead of an error there are gaps. Compare the names of columns before you join files. And don't call `concat` in a loop: collect the tables in a list and join them once.
