Build the ledger of a payments platform. Amounts are integers in **cents**. `createLedger(external)` gets the set of external accounts (like `bank`) that may go negative, and returns `post`, `balances`, `trialBalance` and `lineCount`.

`post(key, lines)` records a journal entry; `lines` is a list of `[account, amount]` pairs. Check in this order:

1. **Idempotency**: if `key` was already posted successfully, return `duplicate <key>` when the lines are identical (compare `JSON.stringify(lines)`), or `conflict <key>: different payload for the same key` otherwise. Nothing is written.
2. **Balance**: the amounts must sum to zero, otherwise `rejected <key>: entry doesn't balance (<sum>)`.
3. **Funds**: for each line on a non-external account, the account's balance plus the line's amount must not be negative, otherwise `rejected <key>: insufficient funds in <account>` (report the first such line).
4. Otherwise append all lines to the journal and return `ok <key>`. Rejected requests don't reserve their key.

Balances are never stored: an account's balance is the sum of its journal lines.

- `balances()`: `account=amount` for every account that has lines, sorted by name, separated by spaces; amounts as money with two decimals (`-60.00`, `0.30`).
- `trialBalance()`: the sum of all lines, formatted the same way (it must be `0.00`).
- `lineCount()`: the number of journal lines.

## Expected output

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
