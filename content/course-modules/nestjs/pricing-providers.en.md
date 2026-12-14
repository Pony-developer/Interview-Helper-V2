`PricingService` converts a price in hryvnias into another currency. Its dependencies aren't classes Nest can find by type, so right now the module fails to start. Wire it with custom providers:

- inject `CLOCK`, `RATES` and `DISCOUNT` into `PricingService` by token; `DISCOUNT` is **optional**: without it the service must still start, with no discount;
- `CLOCK`: a value whose `now()` always returns `new Date("2026-03-01T10:00:00Z")`;
- `RATES` (a symbol): built by a **factory** from the `"RAW_RATES"` provider, adding `UAH: 1`;
- `Notifier`: the abstract class is the token, `EmailNotifier` the implementation;
- `"LEGACY_PRICING"`: another token for the **same** `PricingService` instance.

The checks take the service from the testing module, then compile a second module where a global `PromoModule` provides `DISCOUNT`.

## Expected output

```text
20.00 USD on 2026-03-01
20.00 EUR on 2026-03-01
email: no rate for PLN
one instance: true
alias is the same instance: true
with a 10% discount: 18.00 USD on 2026-03-01
```
