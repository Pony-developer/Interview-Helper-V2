An order has two products; the server (ASP.NET) expects names like `items[0].sku` and `items[0].count`. As it stands: `items[0].sku=nova&items[0].count=1&items[1].sku=boots&items[1].count=2`.

The code of a product can be seen, can't be edited, but is sent. The quantity is a whole number from 1. Each product is a group with the name `Product 1`, `Product 2`.
