Напишіть `createContainer()` з методами:

- `register(name, factory, { lifetime = "singleton" } = {})`: `factory(container)` будує сервіс; `lifetime` — `"singleton"` (будується раз) або `"transient"` (на кожен `get`); повторна реєстрація заміняє сервіс і забуває його екземпляр;
- `get(name)`: невідоме ім'я кидає `Error("Unknown service: x")`; цикл кидає `Error("Cycle: a -> b -> a")`;
- `createScope()`: дочірній контейнер, що бачить сервіси батька, але може їх перевизначати; перевизначення не впливають на батька.

## Очікуваний вивід

```text
GET /api/users true built: 1
true
FAKE /users | GET /api/users | /api
Cycle: a -> b -> a
Unknown service: nope
```
