An empty cell is also information. Before you fill it, ask **why** it's empty.

| Why there's no value | Example | What to do |
| --- | --- | --- |
| by accident | the sensor lost the connection | drop or fill |
| it depends on other columns | in one shop they don't ask for the age | fill by groups |
| it depends on the value itself | people with a high income don't tell it | filling won't remove the bias; say so in the report |
| there can't be one | "date of return" for goods that weren't returned | it's not a gap, but the answer "no" |

## Find them

```python
import numpy as np
import pandas as pd

df = pd.DataFrame({"name": ["Anna", "", "Olha", None], "age": [31, 0, np.nan, 28], "phone": ["050", "n/a", "067", "-"]})
print(df.isna().sum().to_dict())

df = df.replace({"name": {"": None}, "phone": {"n/a": None, "-": None}, "age": {0: np.nan}})
print(df.isna().sum().to_dict())
print(df.isna().mean().round(2).to_dict())
```

```text
{'name': 1, 'age': 1, 'phone': 0}
{'name': 2, 'age': 2, 'phone': 2}
{'name': 0.5, 'age': 0.5, 'phone': 0.5}
```

At first pandas saw two gaps, and there are really six. Empty strings, dashes, zeros and 1900-01-01 are hidden gaps: find them with `value_counts()`.

## Dropping

```python
import pandas as pd

df = pd.DataFrame({"text": ["good", None, "bad", "ok"], "label": [1, 0, None, 1], "age": [None, None, None, 30]})
print(len(df.dropna()), "row remains if we require everything")
print(len(df.dropna(subset=["text", "label"])), "rows remain if we require only what's needed")
print(df.drop(columns=df.columns[df.isna().mean() > 0.5]).columns.tolist())
```

```text
1 row remains if we require everything
2 rows remain if we require only what's needed
['text', 'label']
```

`dropna()` without parameters is almost always too cruel. Require only the columns without which a row has no sense. A row with an unknown **target** is no use for training: don't fill the target.

## Filling

```python
import pandas as pd

df = pd.DataFrame({"team": ["a", "a", "a", "b", "b"], "score": [10, None, 30, 100, None], "city": ["Kyiv", None, "Lviv", None, "Kyiv"]})
print(df["score"].fillna(df["score"].median()).tolist())
print(df["score"].fillna(df.groupby("team")["score"].transform("median")).tolist())
print(df["city"].fillna("unknown").tolist())

temperature = pd.Series([10.0, None, None, 16.0, None])
print(temperature.ffill().tolist(), temperature.interpolate().tolist())
```

```text
[10.0, 30.0, 30.0, 100.0, 30.0]
[10.0, 20.0, 30.0, 100.0, 100.0]
['Kyiv', 'unknown', 'Lviv', 'unknown', 'Kyiv']
[10.0, 10.0, 10.0, 16.0, 16.0] [10.0, 12.0, 14.0, 16.0, 16.0]
```

- numbers: the **median**, because outliers don't move it, or the median of the group;
- categories: a separate value, `"unknown"`;
- time series: the previous value (`ffill`) or a line between neighbours (`interpolate`). Careful: interpolation looks into the future, which is not allowed in forecasting.

Filling makes data look more certain than it is: the spread becomes smaller. Two habits help. Add a column that marks where the value was missing, and write down how many were filled.

## Learn on the training data only

The median is something you've **learned from the data**. If you compute it on the whole table and then split it, information from the test part gets into the training: that's a **data leak**.

```python
import pandas as pd

train = pd.DataFrame({"age": [20, 30, None, 40]})
test = pd.DataFrame({"age": [None, 80]})

median = train["age"].median()                    # learned on train
print(train["age"].fillna(median).tolist(), test["age"].fillna(median).tolist())
```

```text
[20.0, 30.0, 30.0, 40.0] [30.0, 80.0]
```

The same holds for means, scales, lists of categories and everything else that's computed from data. In the next course scikit-learn will do this with `fit` and `transform`; you'll write such a class yourself in the practice.

## Integers with gaps

In pandas the type `Int64`, with a capital letter, can hold integers and gaps together: `df["age"].astype("Int64")`. A gap is shown as `<NA>`. It's useful for identifiers and counters that would otherwise become 31.0.
