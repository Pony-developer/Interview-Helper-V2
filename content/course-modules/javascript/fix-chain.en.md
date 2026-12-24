The function `report(id)` returns a promise with a report about a user, but the chain is broken: the result gets lost, the error disappears, and the session is closed at the wrong time. Fix it **with promises only**, without `async`/`await`:

- if all goes well, the result is `"Ann: 2"` (the name and the number of orders);
- if the **orders** didn't load, the result is `"Ann: no orders"`;
- if the **user** didn't load, the error reaches whoever called `report`;
- `closeSession(id)` is called in every case, and you must **wait** for it before giving the result.

Don't change the other functions.

## Expected output

```text
session closed: 1
Ann: 2
session closed: 2
Ann: no orders
session closed: 0
caller got RangeError
```
