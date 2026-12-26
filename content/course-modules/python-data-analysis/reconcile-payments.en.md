The bank and the online shop keep their own lists of payments, and they don't agree. Find out where.

- `reconcile(bank, shop)` returns a table with the columns `payment`, `bank`, `shop` and `status`, where `bank` and `shop` are the amounts. Take every payment that's in at least one list; sort by `payment` and number the rows from 0. The codes were typed by hand: remove spaces around them and make the letters capital. The status is:
  - `"only bank"` or `"only shop"` if the payment is in one list;
  - `"different"` if the amounts differ by a cent (0.01) or more;
  - `"ok"` otherwise;
- `report(result)`: a dictionary with the number of rows for each status **except** `"ok"`, in alphabetical order.

`how="outer"` with `indicator=True` will help. Don't change the given tables.

## Expected output

```text
  payment   bank     shop     status
0     A-1  100.0  100.000         ok
1     A-2  250.0  205.000  different
2     A-3   75.5   75.500         ok
3     A-4    NaN   40.000  only shop
4     A-5   20.0      NaN  only bank
5     A-6   60.0   60.004         ok
{'different': 1, 'only bank': 1, 'only shop': 1}
the tables are untouched: [' A-1', 'a-2', 'A-3', 'A-5', 'A-6']
nothing to do: {}
```
