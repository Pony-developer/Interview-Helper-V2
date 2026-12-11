When a customer is put on **Credit Hold** (`creditonhold`), the sales team must explain why.

Add one business rule to `account`: when Credit Hold is **Yes**,

- **Description** becomes required,
- **Credit Limit** (`creditlimit`) is locked.

Test it: open Contoso, tab *Billing*, turn the hold on and off.
