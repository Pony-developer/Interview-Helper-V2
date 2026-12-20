Build an **event-sourced** account service. Nothing stores the current balance: the service keeps an append-only list of events and rebuilds an account's state by replaying its events.

`createAccountService()` returns `execute(cmd)`, `describe(id)` and `eventCount()`.

Events (each stored with `account` and `version`, numbered 1, 2, 3… per account): `AccountOpened { owner }`, `MoneyDeposited { amount }`, `MoneyWithdrawn { amount }`, `AccountClosed`.

`execute(cmd)`:

1. Rebuild the account's state from its events (no events → version 0).
2. **Optimistic concurrency**: if `cmd.expectedVersion` isn't the current version, return `rejected <account>: expected version <e>, actual <v>`.
3. Decide, in this order: `open` → `AccountOpened`; any other command on a closed account → `account closed`; `deposit` → `MoneyDeposited`; `withdraw` more than the balance → `insufficient funds`, otherwise `MoneyWithdrawn`; `close` with a non-zero balance → `balance must be 0 to close`, otherwise `AccountClosed`.
4. On a rule violation return `rejected <account>: <reason>`. Otherwise append the events and return `ok <account> v<new version> <EventType>`.

`describe(id)` returns `<id>: <owner> balance=<n> <open|closed> v<version>`; `eventCount()` returns the number of stored events.

## Expected output

```text
ok acc-1 v1 AccountOpened
ok acc-1 v2 MoneyDeposited
ok acc-1 v3 MoneyWithdrawn
rejected acc-1: insufficient funds
rejected acc-1: expected version 2, actual 3
ok acc-2 v1 AccountOpened
ok acc-2 v2 MoneyDeposited
rejected acc-2: balance must be 0 to close
ok acc-2 v3 MoneyWithdrawn
ok acc-2 v4 AccountClosed
rejected acc-2: account closed
acc-1: Ann balance=70 open v3
acc-2: Bob balance=0 closed v4
events stored: 7
```
