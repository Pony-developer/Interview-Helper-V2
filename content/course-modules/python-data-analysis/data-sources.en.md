In courses data comes as a neat CSV. At work it's in databases, in cloud storage, behind an API and in somebody's spreadsheet.

## A database

`pd.read_sql` runs a query and returns a table. Here is SQLite, which is built into Python; with PostgreSQL only the connection differs:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
pd.DataFrame({
    "city": ["Kyiv", "Lviv", "Kyiv", "Odesa"], "amount": [100, 40, 60, 80], "status": ["paid", "paid", "new", "paid"],
}).to_sql("orders", db, index=False)

query = "SELECT city, SUM(amount) AS total FROM orders WHERE status = ? GROUP BY city ORDER BY total DESC"
print(pd.read_sql(query, db, params=("paid",)))
```

```text
    city  total
0   Kyiv    100
1  Odesa     80
2   Lviv     40
```

Two rules:

1. **Values go into `params`**, never into an f-string. Otherwise a value such as `' OR 1=1 --` becomes part of the command: that's SQL injection.
2. **Let the database work.** Filter, group and choose columns in the query. `SELECT *` over a table of a hundred million rows fills your memory and slows down the site that uses the same database.

What's better written in SQL, and what in pandas? Selecting, joining and summing up large tables is for SQL. Cleaning text, reshaping, statistics, charts and features for a model are for pandas.

## SQL over your own tables

**DuckDB** is an analytical database inside your program. It sees DataFrames by the names of variables and reads files without loading them completely:

```python
import duckdb
import pandas as pd

calls = pd.DataFrame({"model": ["small", "large", "small"], "ms": [200, 900, 300]})
print(duckdb.sql("SELECT model, count(*) AS n, avg(ms) AS mean_ms FROM calls GROUP BY model ORDER BY model").df())
```

```text
   model  n  mean_ms
0  large  1    900.0
1  small  2    250.0
```

With files it looks like this: `duckdb.sql("SELECT … FROM 'logs/*.parquet'")`. It's a good way to work with data that's larger than memory.

## File formats

| Format | Good | Bad |
| --- | --- | --- |
| CSV | opens everywhere | no types, slow, disputes about delimiters |
| JSON, JSONL | nested data, logs, data for models | large, slow |
| Excel | that's what people send | formatting instead of structure, dates get spoiled |
| Parquet | small, fast, keeps types | not readable by eye |

Data for your own work is best kept in **Parquet**:

```python
import os
import pandas as pd
import pyarrow          # the library that pandas uses for Parquet

df = pd.DataFrame({"day": pd.date_range("2026-01-01", periods=5000, freq="h"), "zip": ["01001", "79000"] * 2500})
df.to_csv("data.csv", index=False)
df.to_parquet("data.parquet")
print("Parquet is at least twice as small:", os.path.getsize("data.csv") > 2 * os.path.getsize("data.parquet"))
print("csv:    ", pd.read_csv("data.csv").dtypes.astype(str).to_dict())
print("parquet:", pd.read_parquet("data.parquet").dtypes.astype(str).to_dict())
print(pd.read_parquet("data.parquet", columns=["zip"]).shape)
```

```text
Parquet is at least twice as small: True
csv:     {'day': 'str', 'zip': 'int64'}
parquet: {'day': 'datetime64[us]', 'zip': 'str'}
(5000, 1)
```

After CSV the date became text and the postal codes became numbers. Parquet kept both, and it can read only the columns you need.

## An API

Services return pages of nested JSON. The scheme is always the same: collect the records of all the pages, then unfold them.

```python
import pandas as pd

pages = [                                     # as if from GET /tickets?page=1, 2
    {"items": [{"id": 1, "user": {"name": "Anna", "plan": "pro"}, "tags": ["bug"]}], "next": 2},
    {"items": [{"id": 2, "user": {"name": "Ivan"}, "tags": []}], "next": None},
]
records = [item for page in pages for item in page["items"]]
print(pd.json_normalize(records))
```

```text
   id   tags user.name user.plan
0   1  [bug]      Anna       pro
1   2     []      Ivan       NaN
```

Save the raw answers to a file before processing. If a mistake is found in your code tomorrow, you won't have to download everything again.

## Before you take the data

- May I use it? Personal data, licences and contracts with customers limit this.
- How fresh is it, and how often is it updated?
- Who knows what the columns mean? `status = 3` can't be guessed from the table.
