There are three tables: customers, orders and items of orders. Join them so that nothing is lost and nothing is counted twice.

- `with_names(orders, customers)`: all the orders with the customer's name; `"unknown"` if there's no such customer. If a customer occurs twice in the second table, `merge` must raise a `MergeError`: use `validate`;
- `without_orders(customers, orders)`: a list of names of customers who haven't ordered anything;
- `total_by_customer(customers, orders)`: a dictionary from a name to the sum of orders, an ordinary `int`, with 0 for those who have none. The order is the same as in `customers`;
- `with_item_count(orders, items)`: the orders with the integer column `items`. Count the items first, and only then join: the number of rows must not change.

The checks also show what happens to the revenue if you simply join orders with items.

## Expected output

```text
   order_id  customer_id  amount     name
0        10            1     100     Anna
1        11            1      50     Anna
2        12            3      70     Olha
3        13            9      30  unknown
no orders: ['Ivan', 'Petro']
totals: {'Anna': 150, 'Ivan': 0, 'Olha': 70, 'Petro': 0}
orders with items: 420 is a wrong revenue
   order_id  customer_id  amount  items
0        10            1     100      3
1        11            1      50      1
2        12            3      70      1
3        13            9      30      0
rows and revenue are safe: True 250
MergeError: Merge keys are not unique in right dataset
```
