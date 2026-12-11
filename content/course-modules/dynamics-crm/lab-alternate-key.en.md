The ERP identifies customers by **account number**.

1. Make `accountnumber` an **alternate key** of `account`.
2. Through the Web API, by the key: create the account `ACC-100` with the name `Tailspin Toys`.
3. By the key: rename `ACC-002` to `Fabrikam Inc.`

Both requests are a `PATCH` to `accounts(accountnumber='…')`. Don't use ids.
