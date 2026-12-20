Збудуйте сервіс рахунків на **event sourcing**. Поточний баланс ніде не зберігається: сервіс тримає список подій лише для додавання й відновлює стан рахунку, відтворюючи його події.

`createAccountService()` повертає `execute(cmd)`, `describe(id)` і `eventCount()`.

Події (кожна зберігається з `account` і `version`, що нумерується 1, 2, 3… окремо для кожного рахунку): `AccountOpened { owner }`, `MoneyDeposited { amount }`, `MoneyWithdrawn { amount }`, `AccountClosed`.

`execute(cmd)`:

1. Відновіть стан рахунку з його подій (немає подій → версія 0).
2. **Оптимістична конкурентність**: якщо `cmd.expectedVersion` не дорівнює поточній версії, поверніть `rejected <account>: expected version <e>, actual <v>`.
3. Ухваліть рішення в такому порядку: `open` → `AccountOpened`; будь-яка інша команда на закритому рахунку → `account closed`; `deposit` → `MoneyDeposited`; `withdraw` більше за баланс → `insufficient funds`, інакше `MoneyWithdrawn`; `close` з ненульовим балансом → `balance must be 0 to close`, інакше `AccountClosed`.
4. При порушенні правила поверніть `rejected <account>: <reason>`. Інакше додайте події й поверніть `ok <account> v<нова версія> <EventType>`.

`describe(id)` повертає `<id>: <owner> balance=<n> <open|closed> v<version>`; `eventCount()` повертає кількість збережених подій.

## Очікуваний вивід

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
