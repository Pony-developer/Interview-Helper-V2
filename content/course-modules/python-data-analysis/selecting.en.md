## Columns and rows

```python
import pandas as pd

df = pd.DataFrame(
    {"name": ["Anna", "Ivan", "Olha", "Petro"], "age": [31, 45, 28, 61], "city": ["Kyiv", "Lviv", "Kyiv", "Odesa"]},
    index=[10, 20, 30, 40],
)
print(df["age"].tolist())                       # one column: a Series
print(df[["name", "city"]].shape)               # a list of columns: a DataFrame
print(df.loc[20, "name"], "|", df.iloc[0, 0])   # by label | by position
print(df.loc[20:30, "name":"age"])
```

```text
[31, 45, 28, 61]
(4, 2)
Ivan | Anna
    name  age
20  Ivan   45
30  Olha   28
```

- `loc[rows, columns]` looks for **labels**. A slice includes its end, unlike everywhere else in Python;
- `iloc[rows, columns]` counts **positions** from 0, like a list.

The difference shows after sorting or filtering, when the labels are no longer 0, 1, 2. If the labels carry no meaning, renumber the rows with `reset_index(drop=True)`.

## Filters

A condition gives a Series of `True` and `False`, and it selects rows:

```python
import pandas as pd

df = pd.DataFrame({"name": ["Anna", "Ivan", "Olha", "Petro"], "age": [31, 45, 28, 61], "city": ["Kyiv", "Lviv", "Kyiv", "Odesa"]})
print(df[(df["age"] > 30) & (df["city"] != "Lviv")])
print(df[df["city"].isin(["Kyiv", "Lviv"])]["name"].tolist())
print(df[df["age"].between(28, 45)]["name"].tolist())
print(df.query("age > 40 and city != 'Kyiv'")["name"].tolist())
print("share from Kyiv:", (df["city"] == "Kyiv").mean())
```

```text
    name  age   city
0   Anna   31   Kyiv
3  Petro   61  Odesa
['Anna', 'Ivan', 'Olha']
['Anna', 'Ivan', 'Olha']
['Ivan', 'Petro']
share from Kyiv: 0.5
```

As in NumPy, use `&`, `|`, `~` and brackets. A missing value satisfies no condition except `!=`, so rows can disappear quietly: compare the number of rows before and after.

## Sorting

```python
import pandas as pd

df = pd.DataFrame({"name": ["Anna", "Ivan", "Olha"], "team": ["b", "a", "b"], "score": [7, 9, 8]})
print(df.sort_values(["team", "score"], ascending=[True, False]))
print(df.nlargest(2, "score")["name"].tolist())
```

```text
   name team  score
1  Ivan    a      9
2  Olha    b      8
0  Anna    b      7
['Ivan', 'Olha']
```

## New columns

```python
import pandas as pd

df = pd.DataFrame({"item": ["pen", "book"], "price": [2.0, 15.0], "count": [10, 1]})
df["total"] = df["price"] * df["count"]
print(df)
better = df.assign(vat=df["total"] * 0.2).rename(columns={"item": "product"}).drop(columns=["count"])
print(better)
print(df.columns.tolist())
```

```text
   item  price  count  total
0   pen    2.0     10   20.0
1  book   15.0      1   15.0
  product  price  total  vat
0     pen    2.0   20.0  4.0
1    book   15.0   15.0  3.0
['item', 'price', 'count', 'total']
```

`df["total"] = …` changes the table. `assign`, `rename`, `drop`, `sort_values` and most other methods return a **new** one, so they can be chained, and the result has to be saved.

For conditions use `np.where` and `np.select` from the previous module, for replacements by a dictionary `df["code"].map({"UA": "Ukraine"})`. Avoid `df.apply(f, axis=1)`: it's a hidden loop over rows.

## Changing some rows

The right way is one call of `loc`: which rows, which column.

```python
import pandas as pd

df = pd.DataFrame({"name": ["Anna", "Ivan"], "age": [31, 450]})

wrong = df[df["age"] > 120]          # a new table
wrong["age"] = 45                    # it changes only this new table
print("after the wrong way:", df["age"].tolist())

df.loc[df["age"] > 120, "age"] = 45
print("after loc:", df["age"].tolist())
```

```text
after the wrong way: [31, 450]
after loc: [31, 45]
```

In pandas 3 any selection behaves like a copy (it's called **copy-on-write**), so changing it never affects the original. In pandas 2 the same code sometimes worked and sometimes gave the famous `SettingWithCopyWarning`. With `loc` it works everywhere.

## Rows are matched by labels

```python
import pandas as pd

a = pd.Series([1, 2], index=["x", "y"])
b = pd.Series([10, 20], index=["y", "z"])
print(a + b)
```

```text
x     NaN
y    12.0
z     NaN
dtype: float64
```

pandas adds up by labels, not by order. It's a protection against mixed-up rows, but if you didn't expect it, a column suddenly fills with `NaN`. In that case check the indexes of both parts.
