pandas keeps the whole table in memory, and operations make copies, so you need several times more memory than the table takes. For most work this is fine. When it isn't, go down this list and stop as soon as it helps.

## 1. Don't load what you don't need

Columns with `usecols`, rows with a `WHERE` in the query, months with separate files. And keep the data in Parquet and not in CSV.

## 2. Choose smaller types

```python
import numpy as np
import pandas as pd

n = 100_000
rng = np.random.default_rng(0)
df = pd.DataFrame({
    "city": rng.choice(["Kyiv", "Lviv", "Odesa"], n),
    "age": rng.integers(18, 80, n),
    "score": rng.random(n),
}).astype({"age": "int64"})
small = df.astype({"city": "category", "age": "int8", "score": "float32"})
ratio = df.memory_usage(deep=True).sum() / small.memory_usage(deep=True).sum()
print("at least 3 times smaller:", ratio > 3)
print(small.dtypes.astype(str).to_dict())
print(small["city"].cat.categories.tolist(), small["city"].cat.codes.head(3).tolist())
```

```text
at least 3 times smaller: True
{'city': 'category', 'age': 'int8', 'score': 'float32'}
['Kyiv', 'Lviv', 'Odesa'] [2, 1, 1]
```

`category` stores each text once, and a small number in each row. It pays off when there are few different values. `int8` holds only −128…127: check the range first, since a value that doesn't fit gets spoiled. `df.memory_usage(deep=True)` shows how much each column takes.

## 3. Avoid slow code

Loops over rows (`iterrows`, `apply(axis=1)`) are the usual reason why "pandas is slow". Replace them with operations on columns, `map` and `merge`, and half an hour turns into seconds.

## 4. Read in parts

If the result is small, the whole table isn't needed at once:

```python
import io
import pandas as pd

file = io.StringIO("city,amount\n" + "Kyiv,10\nLviv,5\nKyiv,1\n" * 1000)

total = pd.Series(dtype="int64")
for part in pd.read_csv(file, chunksize=700):
    total = total.add(part.groupby("city")["amount"].sum(), fill_value=0)
print(total.astype("int64").to_dict())
```

```text
{'Kyiv': 11000, 'Lviv': 5000}
```

Sums and counts can be added up over the parts. Means can't: keep the sum and the count. A median can't be put together this way at all.

## 5. Take another engine

**DuckDB** (SQL) and **Polars** (a library like pandas) read files in parts, use all the cores of the processor and load only the necessary columns.

```python
import polars as pl

orders = pl.DataFrame({"city": ["Kyiv", "Lviv", "Kyiv", "Odesa"], "amount": [10, 40, 25, 3]})
query = (
    orders.lazy()
    .filter(pl.col("amount") > 5)
    .group_by("city")
    .agg(pl.col("amount").sum().alias("total"), pl.len().alias("orders"))
    .sort("total", descending=True)
)
print(query.collect().to_dicts())
```

```text
[{'city': 'Lviv', 'total': 40, 'orders': 1}, {'city': 'Kyiv', 'total': 35, 'orders': 2}]
```

`lazy()` only writes down the plan, and `collect()` carries it out. Seeing the whole plan, Polars moves the filter to the reading of the file. For a file one begins with `pl.scan_parquet("orders/*.parquet")`.

Both exchange data with pandas easily. A usual combination: heavy filtering and grouping in DuckDB or Polars, then a small table in pandas for charts and models.

## 6. Many computers

**Spark** and cloud warehouses such as BigQuery or Snowflake are for terabytes. They cost money and complicate life, and one ordinary computer with DuckDB copes with tens of gigabytes.

## Measure

Before speeding anything up, find out what's slow: `time.perf_counter()` around the steps, or `%timeit` in a notebook. Usually one step takes 90% of the time, and it isn't the one you thought of.
