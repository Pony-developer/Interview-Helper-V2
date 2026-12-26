Prepare a table with gaps for training a model, so that nothing leaks from the test set.

- `gaps(df)`: a table whose index is the name of the column, with the columns `missing` (how many) and `share` (rounded to 3 digits). Only columns with gaps, the most missing first; if equal, in their order in the table;
- `drop_unlabelled(df, target)`: only rows with a known target;
- `GapFiller.fit(df)`: remember the medians of `age` and `income`, return `self`;
- `GapFiller.transform(df)`: a new table. Add the columns `age_missing` and `income_missing` with 0 and 1, in this order, then fill the numbers with the medians **from `fit`** and the city with `"unknown"`.

In the output look at the test table: its income of 500 didn't influence the filler.

## Expected output

```text
        missing  share
age           2  0.333
city          1  0.167
income        1  0.167
target        1  0.167
    age  city  income  target  age_missing  income_missing
0  25.0  Kyiv    30.0     0.0            0               0
1  31.0  Lviv    28.0     1.0            1               0
3  31.0  Kyiv    32.5     0.0            0               1
4  31.0  Lviv    35.0     1.0            1               0
5  60.0  Kyiv    70.0     1.0            0               0
    age     city  income  target  age_missing  income_missing
0  31.0  unknown    32.5       1            1               1
1  90.0    Odesa   500.0       0            0               0
originals keep their gaps: 5 3
```
