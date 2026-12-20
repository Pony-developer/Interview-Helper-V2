Збудуйте реєстр платіжної платформи. Суми — цілі числа в **центах**. `createLedger(external)` отримує множину зовнішніх рахунків (як-от `bank`), які можуть іти в мінус, і повертає `post`, `balances`, `trialBalance` і `lineCount`.

`post(key, lines)` записує запис у журнал; `lines` — список пар `[account, amount]`. Перевіряйте в такому порядку:

1. **Ідемпотентність**: якщо `key` уже успішно проведено, поверніть `duplicate <key>`, коли рядки ідентичні (порівнюйте `JSON.stringify(lines)`), або `conflict <key>: different payload for the same key` інакше. Нічого не записується.
2. **Баланс**: суми мають давати нуль, інакше `rejected <key>: entry doesn't balance (<sum>)`.
3. **Кошти**: для кожного рядка на незовнішньому рахунку баланс рахунку плюс сума рядка не має бути від'ємним, інакше `rejected <key>: insufficient funds in <account>` (повідомте про перший такий рядок).
4. Інакше додайте всі рядки в журнал і поверніть `ok <key>`. Відхилені запити не резервують свій ключ.

Баланси ніколи не зберігаються: баланс рахунку — сума його рядків у журналі.

- `balances()`: `account=amount` для кожного рахунку, що має рядки, відсортовано за назвою, через пробіл; суми як гроші з двома знаками після крапки (`-60.00`, `0.30`).
- `trialBalance()`: сума всіх рядків у тому самому форматі (має бути `0.00`).
- `lineCount()`: кількість рядків у журналі.

## Очікуваний вивід

```text
ok dep-1
ok pay-1
duplicate pay-1
conflict pay-1: different payload for the same key
rejected pay-2: insufficient funds in alice
rejected bad-1: entry doesn't balance (-10)
ok ref-1
ok pay-3
ok wd-1
balances: alice=50.00 bank=-60.00 fees=0.30 merchant=9.70
trial balance: 0.00
journal lines: 13
```
