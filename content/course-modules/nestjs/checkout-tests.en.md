This time you write the **tests**, not the service. `CheckoutService` charges a card, optionally with a coupon. It depends on a coupons repository, a payments gateway and a clock. The real gateway refuses to work in tests, so the only test you were given fails.

1. In `makeService`, build the testing module from `CheckoutModule` and override two providers: `PaymentsGateway` with a fake that pushes every charged amount into `charges` and returns `{ id: "pay_1" }`, `{ id: "pay_2" }`, …, and `CLOCK` with a clock fixed at `2026-06-01`.
2. In `defineTests`, write **at least three** tests with the provided `it()`, `expect()` and `expectToThrow()`.

The checks run your tests against the real service (they must all pass) and then against two broken versions of it: one accepts **expired coupons**, the other **charges the card twice**. Good tests catch both bugs. The coupons available: `SPRING10` (10%, valid until 2026-12-31) and `OLD50` (expired in 2025).

## Expected output

```text
tests: 3 or more
correct service: every test passes
bug: an expired coupon is accepted -> caught
bug: the card is charged twice -> caught
```
