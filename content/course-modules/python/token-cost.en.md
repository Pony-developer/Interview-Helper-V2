A language model charges for **tokens**, small pieces of text: one price for the tokens you send, a higher one for those it writes. Work out what a feature will cost before you build it.

Fill in the calculations and print the report:

- `request_cost` is the price of one request; both prices are **per million** tokens;
- `daily_cost` is the price of all requests of a day;
- `requests_in_budget` is the number of whole requests the budget pays for, as an `int`; `left` is what remains of the budget;
- tokens are printed with a thousands separator, the price of a request with four decimals, other sums with two.

The format goes after a colon inside the braces: `f"{1234.5:,.2f}"` gives `1,234.50`.

## Expected output

```text
Model: small-model
Tokens per request: 13,280
One request: $0.0498
One day: $74.70
Budget of $20: 401 requests, $0.03 left
```
