Here you write not the function but its tests. The function `parse_price(text)` promises:

- `"$12"` gives `12.0`, and `"$1,234.50"` gives `1234.5`;
- spaces around the price are fine;
- anything else raises `ValueError`: no dollar sign, an empty text, words.

The checks run your tests against the correct version, where all must pass, and then against five broken ones, where at least one test must fail for each. Every function whose name starts with `test_` is run, without arguments, so use a loop instead of `parametrize`.

## Expected output

```text
the correct version: all tests pass
forgets_commas: caught
loses_cents: caught
hates_spaces: caught
needs_no_dollar: caught
invents_zero: caught
```
