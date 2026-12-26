People type, programs export, formats change. Here are the four kinds of dirt that you'll meet in nearly every table.

## Numbers and dates that became text

One bad value turns a whole column into text. `"10" + "5"` is then `"105"`, and sorting puts 9 after 10.

```python
import pandas as pd

price = pd.Series(["1 200,50", "80", "35 USD", "free"])
numbers = pd.to_numeric(price.str.replace(" ", "").str.replace(",", "."), errors="coerce")
print(numbers.tolist())
print("couldn't read:", price[numbers.isna()].tolist())

dates = pd.Series(["31.01.2026", "05.02.2026", "2026-02-30"])
print(pd.to_datetime(dates, format="%d.%m.%Y", errors="coerce").tolist())
```

```text
[1200.5, 80.0, nan, nan]
couldn't read: ['35 USD', 'free']
[Timestamp('2026-01-31 00:00:00'), Timestamp('2026-02-05 00:00:00'), NaT]
```

`errors="coerce"` turns what it can't read into a gap. Always look at **what** was lost, as in the second line. If you use `coerce` blindly, then one day a new format will quietly erase the column.

Give dates an explicit `format`. Is 05.02 the fifth of February or the second of May? A computer can't know.

## One thing, many spellings

```python
import pandas as pd

city = pd.Series(["Kyiv", " kyiv", "KYIV ", "Kiev", "Lviv", "lviv"])
print(city.nunique(), "cities at first")
clean = city.str.strip().str.lower().replace({"kiev": "kyiv"}).str.title()
print(clean.nunique(), "after cleaning:", clean.value_counts().to_dict())
```

```text
6 cities at first
2 after cleaning: {'Kyiv': 4, 'Lviv': 2}
```

The recipe: `strip`, one letter case, a dictionary of replacements, and `value_counts()` until there's nothing strange left. For a check use a list of allowed values: `df[~df["city"].isin(allowed)]`.

## Duplicates

```python
import pandas as pd

df = pd.DataFrame({
    "email": ["a@x.com", "a@x.com", "b@x.com", "A@x.com"],
    "phone": ["111", "111", "222", "333"],
    "updated": ["2026-01-01", "2026-01-01", "2026-01-03", "2026-02-01"],
})
print("full copies:", df.duplicated().sum())
df["email"] = df["email"].str.lower()
print("by email:", df.duplicated("email").sum())
print(df.sort_values("updated").drop_duplicates("email", keep="last"))
```

```text
full copies: 1
by email: 2
     email phone     updated
2  b@x.com   222  2026-01-03
3  a@x.com   333  2026-02-01
```

First clean, then look for duplicates: otherwise `A@x.com` and `a@x.com` are different people. If the copies differ, you need a **rule** for which one stays, for example the newest.

Not every repetition is a mistake. Two identical orders on one day may be two purchases. Ask about the key: which columns must be unique?

For models duplicates are doubly dangerous: if the same text gets into both training and test data, the model simply remembers the answer.

## Outliers

```python
import pandas as pd

age = pd.Series([23, 31, 28, 45, 38, 29, 450, -1, 33])
print("impossible:", age[~age.between(0, 120)].tolist())

spent = pd.Series([10, 12, 15, 11, 14, 13, 90])
q1, q3 = spent.quantile([0.25, 0.75])
limit = q3 + 1.5 * (q3 - q1)
print("unusual, above", limit, ":", spent[spent > limit].tolist())
```

```text
impossible: [450, -1]
unusual, above 19.0 : [90]
```

There are two different cases:

- **impossible** values, such as an age of 450, are errors: fix them or make them gaps;
- **unusual** values may be true. The rule with quartiles only shows whom to look at.

Don't delete unusual rows just so that the chart looks nicer. Frauds, large customers and failures are all outliers, and often it's for their sake that the analysis is done. If they prevent you from seeing the rest, use the median, a logarithm, or cut the values with `clip`, and say so.

## Rules of a clean job

1. **Don't edit the raw data.** The original stays as it came; cleaning is code that can be run again.
2. **Count.** How many rows there were, how many were dropped and why, how many values were corrected.
3. **Make functions**, one step in each: they can be tested and used for the next file.
4. **Fix the source** if it's possible. A list instead of a free text field on the form is better than any cleaning.
