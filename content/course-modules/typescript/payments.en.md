A payment service sends three kinds of events, described by the union `Payment`. Write:

- `describe(p)`: `Card **** 4242: +250`; `Transfer from ...6001: +1000 (fee 5)` (the last 4 characters of the IBAN; the fee part only when there is a fee); `Refund for INV-17: -250`. End the `switch` with `assertNever(p)`, so an unknown type throws;
- `balance(payments)`: cards and transfers add their amount, a transfer's fee is subtracted, refunds subtract their amount;
- `parseAmount(input)`: a number stays a number, a string is trimmed and converted. Return `null` for `null`, `undefined`, empty strings, anything that isn't a finite number and negative amounts.

## Expected output

```text
Card **** 4242: +250
Transfer from ...6001: +1000 (fee 5)
Refund for INV-17: -250
Transfer from ...6789: +40
Balance: 1035
[ 12, 7.5, 3, null, null, null, null, null, null ]
Unexpected: {"type":"cash","amount":5}
```
