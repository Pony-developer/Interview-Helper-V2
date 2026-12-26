A date looks simple until you need to know "how many working hours passed" or "how many users came on the 29th of March". Text can't answer that, so the first step is always to turn it into the `datetime` type.

```python
import pandas as pd

df = pd.DataFrame({"when": ["2026-03-05 08:15", "2026-03-07 21:40", "2026-04-01 13:00"]})
df["when"] = pd.to_datetime(df["when"])
print(df.dtypes.astype(str).to_dict())
print(df.assign(date=df["when"].dt.date, month=df["when"].dt.month, hour=df["when"].dt.hour, day=df["when"].dt.day_name()))
print(df[df["when"] >= "2026-03-07"].shape, (df["when"].dt.dayofweek >= 5).tolist())
```

```text
{'when': 'datetime64[us]'}
                 when        date  month  hour        day
0 2026-03-05 08:15:00  2026-03-05      3     8   Thursday
1 2026-03-07 21:40:00  2026-03-07      3    21   Saturday
2 2026-04-01 13:00:00  2026-04-01      4    13  Wednesday
(2, 1) [False, True, False]
```

- `.dt` gives the parts: `year`, `month`, `day`, `hour`, `dayofweek` (Monday is 0), `day_name()`, `quarter`;
- dates can be compared with ordinary strings in the form `2026-03-07`;
- if the source has another form, give it: `format="%d/%m/%Y %H:%M"`. Unix time is read with `unit="s"`.

## The difference is a duration

```python
import pandas as pd

start = pd.to_datetime(pd.Series(["2026-02-27 10:00", "2026-03-01 09:30"]))
end = pd.to_datetime(pd.Series(["2026-03-02 16:00", "2026-03-01 09:45"]))
took = end - start
print(took.tolist())
print((took / pd.Timedelta(hours=1)).tolist(), took.dt.total_seconds().tolist())
print(start.iloc[0] + pd.Timedelta(days=30), "|", start.iloc[0] + pd.DateOffset(months=1))
```

```text
[Timedelta('3 days 06:00:00'), Timedelta('0 days 00:15:00')]
[78.0, 0.25] [280800.0, 900.0]
2026-03-29 10:00:00 | 2026-03-27 10:00:00
```

Divide a duration by `pd.Timedelta(hours=1)` and you get hours as a number. Don't use `.dt.seconds` for it: it drops whole days.

A month isn't 30 days: `DateOffset(months=1)` keeps the day of the month.

## Time zones

"22:30" means nothing until it's known where. A time without a zone is called **naive**, a time with one is **aware**.

```python
import pandas as pd

utc = pd.to_datetime(pd.Series(["2026-03-28T22:30:00Z", "2026-03-29T22:30:00Z"]))
kyiv = utc.dt.tz_convert("Europe/Kyiv")
print(utc.dt.date.tolist())
print(kyiv.tolist())
print("days of the week in Kyiv:", kyiv.dt.day_name().tolist())

naive = pd.Series(pd.to_datetime(["2026-07-01 12:00"]))
print(naive.dt.tz_localize("Europe/Kyiv").dt.tz_convert("UTC").tolist())
```

```text
[datetime.date(2026, 3, 28), datetime.date(2026, 3, 29)]
[Timestamp('2026-03-29 00:30:00+0200', tz='Europe/Kyiv'), Timestamp('2026-03-30 01:30:00+0300', tz='Europe/Kyiv')]
days of the week in Kyiv: ['Sunday', 'Monday']
[Timestamp('2026-07-01 09:00:00+0000', tz='UTC')]
```

Look: 22:30 by UTC on Saturday is already Sunday in Kyiv. And between these two moments the clocks were moved to summer time, so the offset changed from 2 to 3 hours. If you count "users per day" by UTC, some of the evening users go to the wrong day.

- `tz_localize` **says** which zone the numbers on the clock belong to;
- `tz_convert` **shows** the same moment in another zone.

The rule: store and compute in **UTC**; convert to local time only at the end, for people and for questions about hours and days of the week.

## Traps

```python
import pandas as pd

print(pd.to_datetime("03/04/2026"), "|", pd.to_datetime("03/04/2026", dayfirst=True))
mixed = pd.Series(["2026-01-05", "05.01.2026"])
try:
    pd.to_datetime(mixed)
except ValueError as error:
    print("ValueError:", str(error).split(". You")[0])
print(pd.Series(pd.to_datetime(["2026-01-05", None])).isna().tolist())
```

```text
2026-03-04 00:00:00 | 2026-04-03 00:00:00
ValueError: time data "05.01.2026" doesn't match format "%Y-%m-%d"
[False, True]
```

- `03/04` is the 4th of March for Americans and the 3rd of April for Europeans. pandas doesn't ask, it takes the American version;
- a missing date is `NaT`, "not a time"; `isna()` finds it;
- dates like 1970-01-01 or 2099-12-31 are usually marks for "unknown" or "never".
