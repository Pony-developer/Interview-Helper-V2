A temperature sensor writes four values a day. When it loses the connection, it writes `-999`. Answer questions about the data without loops.

- `clean(readings)`: a new array of floats with `nan` instead of `-999`. Don't change the given one;
- `daily_mean(data)`: the mean of every row, skipping the missing values;
- `hottest(data)`: the pair `(day, hour)` of the largest value as ordinary `int`. `np.nanargmax` gives a position in the flat array, and `np.unravel_index` turns it into a row and a column;
- `hours_above(data, limit)`: for every row, how many values are above the limit, as a list. A comparison with `nan` gives `False`, which suits us;
- `evening(data)`: the last two columns;
- `days_by_heat(data)`: the numbers of the days, from the hottest daily mean to the coldest, as a list. `np.argsort` sorts in ascending order.

## Expected output

```text
float64 2 missing | the original is untouched: True
daily means: [15.   16.   18.67]
hottest (day, hour): (2, 2)
hours above 15: [1, 2, 2]
evening columns: [[19.0, 15.0], [21.0, 16.0], [25.0, 18.0]]
days in order of heat: [2, 1, 0]
```
