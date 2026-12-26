Prepare a report on sales by region.

- `summary(df)`: for each region the number of sales `sales`, the sum `total`, the mean `average` and the share of returned ones `returns`. `region` stays an ordinary column, the largest total goes first, and rows are numbered from 0;
- `with_share(df)`: a new table with the column `share`, the part that this sale makes in its region's total;
- `top_sales(df, n)`: the `n` largest sales of each region, sorted by region and then by amount from the largest. Keep the original row labels;
- `big_regions(df, count)`: a list of regions with at least `count` sales, in alphabetical order.

The given table must not change.

## Expected output

```text
  region  sales   total     average   returns
0   east      4  1000.0  250.000000  0.250000
1   west      3   400.0  133.333333  0.333333
2  north      1    90.0   90.000000  0.000000
[0.25, 0.625, 0.125, 0.3, 0.12, 0.08, 0.5, 1.0]
  region manager  amount
6   east   Petro   500.0
3   east    Olha   300.0
7  north   Iryna    90.0
1   west    Ivan   250.0
0   west    Anna   100.0
regions with 3 sales or more: ['east', 'west']
columns of the original: ['region', 'manager', 'amount', 'returned']
```
