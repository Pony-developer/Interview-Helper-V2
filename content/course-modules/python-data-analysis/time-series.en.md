A **time series** is values in the order of time: requests per hour, sales per day, the price of a share. The order matters here: today depends on yesterday, and the future is unknown.

## Bring it to equal steps

Events come at any time, and for analysis you need equal steps. `resample` groups by time:

```python
import pandas as pd

events = pd.DataFrame({
    "time": pd.to_datetime(["2026-05-01 09:00", "2026-05-01 20:00", "2026-05-02 10:00", "2026-05-04 08:00"]),
    "amount": [10, 20, 5, 40],
})
by_group = events.groupby(events["time"].dt.date)["amount"].sum()
by_day = events.resample("D", on="time")["amount"].sum()
print(by_day)
print("mean per day:", by_group.mean(), "by groupby,", by_day.mean(), "by resample")
```

```text
time
2026-05-01    30
2026-05-02     5
2026-05-03     0
2026-05-04    40
Freq: D, Name: amount, dtype: int64
mean per day: 25.0 by groupby, 18.75 by resample
```

On 3 May nothing was sold. An ordinary `groupby` just skipped the day, and the mean came out too high. `resample` has made a row for it, with zero.

Other steps: `"h"` is an hour, `"W"` a week (ending on Sunday), `"ME"` the end of a month, `"15min"` a quarter of an hour. The sum of an empty day is 0, but its mean is missing, and that's right.

## Smooth it

Daily numbers jump. A **rolling** mean shows the direction:

```python
import pandas as pd

days = pd.date_range("2026-06-01", periods=10, freq="D")
sales = pd.Series([10, 12, 11, 13, 14, 30, 28, 12, 13, 13], index=days)
table = pd.DataFrame({"sales": sales, "mean_7": sales.rolling(7).mean().round(1), "mean_3": sales.rolling(3, min_periods=1).mean().round(1)})
print(table)
```

```text
            sales  mean_7  mean_3
2026-06-01     10     NaN    10.0
2026-06-02     12     NaN    11.0
2026-06-03     11     NaN    11.0
2026-06-04     13     NaN    12.0
2026-06-05     14     NaN    12.7
2026-06-06     30     NaN    19.0
2026-06-07     28    16.9    24.0
2026-06-08     12    17.1    23.3
2026-06-09     13    17.3    17.7
2026-06-10     13    17.6    12.7
```

The first six values of `mean_7` are missing: there aren't seven days yet. `min_periods=1` allows an incomplete window. A window of 7 days hides the difference between weekdays and weekends, so it's the most popular one for daily data.

## Compare with the past

`shift` moves the values, so that yesterday stands next to today:

```python
import pandas as pd

days = pd.date_range("2026-06-01", periods=8, freq="D")
sales = pd.Series([100, 110, 105, 120, 130, 300, 280, 90], index=days)
print(pd.DataFrame({
    "sales": sales,
    "yesterday": sales.shift(1),
    "change": sales.pct_change().round(2),
    "vs_last_week": (sales / sales.shift(7) - 1).round(2),
}).tail(3))
```

```text
            sales  yesterday  change  vs_last_week
2026-06-06    300      130.0    1.31           NaN
2026-06-07    280      300.0   -0.07           NaN
2026-06-08     90      280.0   -0.68          -0.1
```

On Monday, 8 June, the sales fell by 68% against Sunday. Is it a disaster? Against the previous Monday it's only 10%. People live by weeks, so compare the same days of the week, and for goods with seasons the same months.

## Don't look into the future

When you prepare features for a forecast, imagine that you stand in the evening of the day before. Everything you use must be known by then:

```python
import pandas as pd

sales = pd.Series([10, 20, 30, 40], index=pd.date_range("2026-06-01", periods=4, freq="D"))
print("wrong:", sales.rolling(2).mean().tolist())
print("right:", sales.shift(1).rolling(2).mean().tolist())
```

```text
wrong: [nan, 15.0, 25.0, 35.0]
right: [nan, nan, 15.0, 25.0]
```

The first line includes today's sales, which are the very thing to be predicted. The model will look brilliant in the test and useless in life. Shift first, then roll.

For the same reason the data is divided **by time**, not at random: train on the earlier part, test on the later one.

```text
train: January – April  |  validation: May  |  test: June
```

## The simplest forecast

Before any model, measure two baselines: "tomorrow will be like today" and "like the same day last week". It happens surprisingly often that a complex model doesn't beat them.
