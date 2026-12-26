The team wants to move the assistant from a provider's API to an open model on its own cards. Count whether it fits, how many cards are needed, and when it's cheaper.

`Model` describes a model, `Card` a graphics card. 1 GiB is `2**30` bytes. 90% of a card's memory may be used (`USABLE`).

- `weights_gib(model, bits)`: the memory for the weights, `billions * 1e9 * bits / 8` bytes, in GiB.
- `kv_kib(model)`: the memory of the cache for one token: `2 * layers * kv_heads * head_size * 2` bytes, in KiB.
- `at_once(model, card, bits, tokens)`: how many conversations of `tokens` tokens fit at the same time: what's left after the weights is divided by the cache of one conversation, rounded down. If the weights don't fit, it's 0.
- `cards_needed(model, card, bits, load)`: `load` has `per_second` (requests per second at the peak), `seconds` (how long one lasts), `tokens`. By Little's law there are `per_second * seconds` conversations at once. Load each card by no more than 80% of `at_once`. Return the number of cards, no fewer than 2 (one may break), or `None` if not even one conversation fits.
- `monthly(cards, card)`: the price of the cards for a month, 730 hours.
- `break_even(cards, card, api_price)`: how many requests a month are needed for the cards to be no dearer than the API; `api_price` is the price of 1,000 requests. Round up.
- `advise(model, card, load, requests, api_price)`: go through 16, 8 and 4 bits in this order and take the first one which needs the **fewest** cards. Return a line:
  - `API: the model doesn't fit`, if none of them suits;
  - `API: 12000 a month against 43800 for 3 cards`, if the API is cheaper;
  - `cards: 3 at 8 bits, 43800 a month against 60000`, if the cards are no dearer.

The sums in the lines are rounded to whole numbers (`:.0f`).

## Expected output

```text
weights: [14.9, 7.5, 3.7] [130.4, 65.2, 32.6]
the cache of one token: 144.0 320.0
at once: {(16, 2000): 24, (16, 16000): 3, (4, 2000): 65, (4, 16000): 8} 0 16
evening: {16: 7, 8: 3, 4: 3} {16: None, 8: 17, 4: 3}
quiet: {16: 2, 8: 2, 4: 2} {16: None, 8: 2, 4: 2}
a month: 29200 | pays off from 973334 requests
API: 40000 a month against 43800 for 3 cards
cards: 3 at 8 bits, 43800 a month against 200000
API: 10000 a month against 29200 for 2 cards
cards: 3 at 4 bits, 131400 a month against 200000
API: the model doesn't fit
```
