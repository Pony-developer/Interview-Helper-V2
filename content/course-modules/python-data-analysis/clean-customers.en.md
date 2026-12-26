A list of customers was collected by hand from several places. Bring it to order.

`clean_customers(raw)` returns a new table with the columns `email`, `city`, `age`, `spent`, `updated`:

- `email`: no spaces around, small letters. It's valid if it looks like `name@domain.zone`: something without spaces and `@`, then `@`, then a part with a dot inside. Rows with an invalid email are dropped;
- `city`: no spaces around, other spellings replaced by the dictionary `CITIES`, the first letter capital;
- `age`: an integer that may be missing (`Int64`). What isn't a number, or isn't from 0 to 120, is a gap;
- `spent`: a number. In the source there are spaces between thousands and decimal commas; what can't be read is a gap;
- `updated`: a date;
- one row for each email, the one with the **latest** `updated`. The result is sorted by email, and rows are numbered from 0.

`problems(raw)` returns a dictionary: how many values of `email`, `age` and `spent` in the raw table can't be used.

A separate function that only converts the columns will serve both.

## Expected output

```text
            email  city   age   spent    updated
0   anna@mail.com  Kyiv    31  1200.5 2026-02-01
1   ivan@mail.com  Lviv    46    95.0 2026-03-15
2  petro@mail.com  Kyiv  <NA>     NaN 2026-01-08
{'email': 'str', 'city': 'str', 'age': 'Int64', 'spent': 'float64', 'updated': 'datetime64[us]'}
{'bad_email': 1, 'bad_age': 2, 'bad_spent': 1}
raw data is untouched: True 6
```
