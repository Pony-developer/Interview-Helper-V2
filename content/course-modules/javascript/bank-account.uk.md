Напишіть клас `Account` і його нащадка `SavingsAccount`.

`Account(owner)`:
- приватний баланс, спершу 0, і гетер `balance`;
- `deposit(sum)` і `withdraw(sum)` повертають `this`. Сума, що не є додатним числом, кидає `RangeError("bad sum")`; зняття понад баланс — `Error("not enough money")`;
- `toString()` дає `"Ann: 50"`.

`SavingsAccount(owner, rate)`:
- `addInterest()` вносить `balance * rate` і повертає `this`;
- `toString()` додає до тексту батька ставку: `"Ann: 110 (10%)"`.

`Account.opened` рахує всі створені рахунки.

## Очікуваний вивід

```text
Bob: 50 50
Ann: 110 (10%)
2 true [ 'owner' ]
RangeError bad sum
RangeError bad sum
Error not enough money
```
