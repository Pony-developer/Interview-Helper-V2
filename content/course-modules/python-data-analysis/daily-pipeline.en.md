Every day a file `raw/2026-05-01.csv` arrives. Write a pipeline that cleans the new ones and isn't afraid of a second run.

- `transform(raw)`: if the columns aren't exactly `COLUMNS`, raise `ValueError(f"unexpected columns: {list(raw.columns)}")`. Turn `amount` into a number (`float64`), drop rows where it can't be read, and drop fully repeated rows;
- `run(force=())`: go through the CSV files of `RAW` in the order of dates. Skip a day if it's already in `CLEAN`, unless it's named in `force`. Save the result under the same name in `CLEAN` (create the folder). First write to a file with the ending `.tmp`, then rename it with `Path.replace`. Return a list of the processed days, such as `["2026-05-01"]`;
- `load_all()`: all the clean days in one table with the column `day`, a date from the name of the file. Number the rows from 0.

The last file comes with semicolons. The pipeline must stop with a clear message and leave nothing half-made.

## Expected output

```text
first run: ['2026-05-01', '2026-05-02']
second run: []
a new day: ['2026-05-03']
['2026-05-01.csv', '2026-05-02.csv', '2026-05-03.csv']
   id  user  amount        day
0   1  anna   100.0 2026-05-01
1   2  ivan    50.0 2026-05-01
2   4  olha    70.0 2026-05-02
3   5  ivan    30.0 2026-05-03
{'id': 'int64', 'user': 'str', 'amount': 'float64', 'day': 'datetime64[us]'}
forced: ['2026-05-01']
still no repetitions: True
ValueError: unexpected columns: ['id;user;amount']
nothing half-made is left: ['2026-05-01.csv', '2026-05-02.csv', '2026-05-03.csv']
```
