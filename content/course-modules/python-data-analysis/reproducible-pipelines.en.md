A notebook is great for exploring: a piece of code, a table, the next piece. But a month later nobody remembers in which order the cells were run and which file was edited by hand. A result that will be used again should be made by a **pipeline**: code that goes from raw data to the finished set by itself.

## Steps are functions

```python
import pandas as pd

def drop_tests(df):
    return df[~df["email"].str.endswith("@test.com")]

def add_total(df, vat):
    return df.assign(total=(df["price"] * df["count"] * (1 + vat)).round(2))

def log(df, name):
    print(f"{name}: {len(df)} rows")
    return df

raw = pd.DataFrame({"email": ["a@x.com", "bot@test.com", "b@x.com"], "price": [10, 1, 20], "count": [2, 1, 1]})
result = (
    raw.pipe(log, "raw")
    .pipe(drop_tests)
    .pipe(log, "without tests")
    .pipe(add_total, vat=0.2)
)
print(result)
```

```text
raw: 3 rows
without tests: 2 rows
     email  price  count  total
0  a@x.com     10      2   24.0
2  b@x.com     20      1   24.0
```

Each function takes a table, returns a **new** one and does one thing. Such functions can be tested on three rows. `pipe` puts them in a readable chain, and the log shows at which step the rows disappear.

## Folders

```text
data/raw/2026-05-01.csv        as it came, never edited
data/clean/2026-05-01.parquet  the result of the cleaning
data/features/…                ready for a model
```

Everything except `raw` can be deleted and computed again. Data usually isn't kept in git: it's large, and may be private. Git holds the code, and the data lies in storage, with versions.

## The same result every time

- **Randomness** with a fixed seed: `df.sample(100, random_state=0)`.
- **Order**: sort before you take "the first 100" or number the rows. A database gives rows in any order.
- **Versions** of libraries in a lock file. Between pandas 2 and 3 even the type of text columns has changed.
- **Parameters** in one place, not scattered through the code: thresholds, dates, paths.
- **Time**: pass the date as a parameter. With `datetime.now()` inside you can't compute yesterday again.

```python
import pandas as pd

def report(orders, day):
    """Knows nothing about today: the day is a parameter."""
    chosen = orders[orders["date"] == pd.Timestamp(day)]
    return {"day": day, "orders": len(chosen), "sum": int(chosen["amount"].sum())}

orders = pd.DataFrame({"date": pd.to_datetime(["2026-05-01", "2026-05-02", "2026-05-02"]), "amount": [5, 7, 8]})
print(report(orders, "2026-05-02"), report(orders, "2026-05-01"))
```

```text
{'day': '2026-05-02', 'orders': 2, 'sum': 15} {'day': '2026-05-01', 'orders': 1, 'sum': 5}
```

## Safe to run again

Pipelines fail: the network, the disk, somebody's typo. After that the natural thing is to run them again, and it must do no harm. Such a pipeline is called **idempotent**.

```python
from pathlib import Path

def append(day, rows):                       # dangerous
    with open("log.txt", "a") as file:
        file.writelines(f"{day},{r}\n" for r in rows)

def replace(day, rows):                      # safe: one file for each day
    temporary = Path(f"{day}.tmp")
    temporary.write_text("".join(f"{day},{r}\n" for r in rows))
    temporary.replace(f"{day}.txt")

for attempt in range(2):                     # the second time after a failure
    append("may-1", [10, 20])
    replace("may-1", [10, 20])
print(len(Path("log.txt").read_text().splitlines()), "rows after append,",
      len(Path("may-1.txt").read_text().splitlines()), "rows after replace")
```

```text
4 rows after append, 2 rows after replace
```

- Replace a whole part (a day, a month) instead of appending. In a database this is "delete the day and insert it" in one transaction, or an upsert by key.
- Write to a temporary file and rename it. If the program dies in the middle, there will be no half-written result.
- Process only what's new, but have a way to recompute any day.

## Who runs it

At first `cron` or a scheduled job in GitHub Actions is enough. When there are dozens of pipelines that wait for each other, people take an orchestrator: Airflow, Dagster or Prefect. They start tasks in the right order, repeat failed ones and show the history. But they don't replace the rules above: a repeated task must be safe to repeat.
