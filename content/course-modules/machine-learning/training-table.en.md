From a log of orders make a table on which a model can learn to predict who will buy during the next days. Features come only from the past, the target only from the future.

- `features(events, moment)`: take only events **before** the moment (`day < moment`). The index is the customer, in alphabetical order; the columns are `orders` (how many orders), `total` (their sum), `days_since` (whole days from the last order to the moment);
- `target(events, moment, days)`: a sorted list of customers who have an order from the moment (inclusive) to `moment + days` (exclusive);
- `training_table(events, moments, days)`: the moments are given as strings. For each one take all the customers from `features` and add the column `buys`: 1 if the customer is in `target`, otherwise 0. The columns go in the order `moment`, `customer`, `orders`, `total`, `days_since`, `buys`; the rows are numbered from 0.

Notice that `petro` isn't in the table: by the 1st of March nothing was known about him. The last check changes all the future orders and makes sure that the features didn't notice.

## Expected output

```text
          orders  total  days_since
customer                           
anna           2    150           9
ivan           1    200          28
olha           2     60          40
['anna', 'petro']
      moment customer  orders  total  days_since  buys
0 2026-02-01     anna       1    100          27     1
1 2026-02-01     olha       2     60          12     0
2 2026-03-01     anna       2    150           9     1
3 2026-03-01     ivan       1    200          28     0
4 2026-03-01     olha       2     60          40     0
the future isn't in the features: True
```
