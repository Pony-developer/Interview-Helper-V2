An export from an accounting program: semicolons, decimal commas, postal codes with leading zeros. Load it properly and answer the first questions.

- `load(text)`: give `read_csv` the right parameters: `sep`, `decimal`, `parse_dates` for `date`, and `dtype` for `zip`;
- `missing(df, column)`: how many values are missing;
- `revenue(df)`: the sum of `amount`;
- `best_customer(df)`: the name with the largest sum of orders. `df.groupby("customer")["amount"].sum()` gives the sums by name, and `idxmax()` the label of the largest value;
- `orders_in_month(df, month)`: a date column has parts in `.dt`, such as `.dt.month`;
- `city_counts(df)`: a dictionary with the number of orders by city, in alphabetical order. Count the missing city as `"unknown"`.

Return ordinary `int` and `float`, not NumPy numbers.

## Expected output

```text
{'order_id': 'int64', 'date': 'datetime64[us]', 'customer': 'str', 'city': 'str', 'zip': 'str', 'amount': 'float64'}
codes keep their zeros: ['01001', '79000', '01001', '03150', '79000']
missing cities: 1
revenue: 606.5
best customer: Olha
orders in March: 3
cities: {'Kyiv': 2, 'Lviv': 2, 'unknown': 1}
```
