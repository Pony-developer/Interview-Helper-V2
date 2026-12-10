Two withdrawals run at the same time and spoil the balance. Write the class `Mutex` with the method `run(fn)`: it executes async functions strictly one after another, in the order of the calls, and returns the result of `fn`. A failed function must not block the next ones.

Then use it inside `withdraw`.

## Expected output

```text
[ 70, 'not enough', 20 ]
balance: 20
```
