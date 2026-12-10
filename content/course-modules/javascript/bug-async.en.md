`loadAll` should load all the users at the same time, keep the order, skip those that failed and report how many failed. Now it returns an empty list and the errors are lost. Fix it.

## Expected output

```text
{ users: [ { id: 1 }, { id: 2 }, { id: 4 } ], failed: 1 }
at the same time: 4
```
