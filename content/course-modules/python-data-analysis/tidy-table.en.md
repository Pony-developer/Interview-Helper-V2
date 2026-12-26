A table of users by year came from a spreadsheet, with years in the columns. Make it fit for analysis.

- `to_long(wide)`: the columns `city`, `year` and `users`. Drop rows without a value, make `year` and `users` integers (`int64`), sort by city and year, number the rows from 0;
- `to_wide(long)`: the opposite, with 0 where there's no value;
- `growth(long)`: a new table with the column `growth`, users divided by the value in the **previous row of the same city**. The first year of each city has none. `shift()` moves a column down by one row, and it works inside groups too;
- `crossing(platforms, plans)`: two lists of the same length turn into a table of counts, with the names `platform` and `plan`.

Look at Odesa: 2025 is missing, so its "growth" is over two years. The number is right, but its label may mislead.

## Expected output

```text
    city  year  users
0   Kyiv  2024    100
1   Kyiv  2025    120
2   Kyiv  2026    150
3   Lviv  2024     40
4   Lviv  2025     50
5   Lviv  2026     45
6  Odesa  2024     30
7  Odesa  2026     60
{'city': 'str', 'year': 'int64', 'users': 'int64'}
year   2024  2025  2026
city                   
Kyiv    100   120   150
Lviv     40    50    45
Odesa    30     0    60
    city  year  users  growth
0   Kyiv  2024    100     NaN
1   Kyiv  2025    120    1.20
2   Kyiv  2026    150    1.25
3   Lviv  2024     40     NaN
4   Lviv  2025     50    1.25
5   Lviv  2026     45    0.90
6  Odesa  2024     30     NaN
7  Odesa  2026     60    2.00
plan      free  paid
platform            
app          1     2
web          1     1
```
