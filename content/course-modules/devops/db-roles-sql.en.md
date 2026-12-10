The shop's application connects to the database as its owner: one SQL injection, and an attacker can drop every table. Set up the rights properly.

1. Create the role **`shop_app`**: it may `SELECT`, `INSERT`, `UPDATE` the tables `orders` and `customers`. It may **not** `DELETE` and has no access to `payments`.
2. Create the role **`shop_report`**: only `SELECT`, and only on `orders`.
3. Create the role **`shop_support`**: `SELECT` on `customers`, but **without the column `card_token`** (grant on the listed columns).
4. Leave the query at the bottom: it prints the result.

The schema is `public`, and all the roles already may use it. Passwords aren't needed here.
