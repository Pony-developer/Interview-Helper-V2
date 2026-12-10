Write the class `Account` and its child `SavingsAccount`.

`Account(owner)`:
- private balance, starting at 0, and a getter `balance`;
- `deposit(sum)` and `withdraw(sum)` return `this`. A sum that isn't a positive number throws `RangeError("bad sum")`; withdrawing more than the balance throws `Error("not enough money")`;
- `toString()` gives `"Ann: 50"`.

`SavingsAccount(owner, rate)`:
- `addInterest()` deposits `balance * rate` and returns `this`;
- `toString()` adds the rate to the parent's text: `"Ann: 110 (10%)"`.

`Account.opened` counts all accounts created.

## Expected output

```text
Bob: 50 50
Ann: 110 (10%)
2 true [ 'owner' ]
RangeError bad sum
RangeError bad sum
Error not enough money
```
