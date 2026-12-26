Work with a table of products whose rows have labels from 101 to 106.

- `available(df, limit)`: products that cost up to `limit` inclusive **and** are in stock, the cheapest first;
- `second_row_name(df)`: the name in the second row by position;
- `price_of(df, label)`: the price in the row with the given label, as an ordinary `float`;
- `raise_prices(df, category, percent)`: a new table where the prices of one category are higher by `percent`, rounded to 2 digits. The given table must not change;
- `with_value(df)`: a table with two columns, `name` and `value = price · stock`. Keep only rows with a value above 0, sort from the largest, and number the rows from 0.

## Expected output

```text
cheap and available: ['Mug', 'Shelf']
second row: Lamp | row 104: 80.0
[264.0, 35.0, 132.0, 88.0, 9.0, 60.0]
the original is untouched: [240.0, 35.0, 120.0, 80.0, 9.0, 60.0]
    name   value
0  Chair  1440.0
1   Desk   720.0
2  Shelf   400.0
3    Mug   360.0
columns of the original: ['name', 'category', 'price', 'stock']
```
