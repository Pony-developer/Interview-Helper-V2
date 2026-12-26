Write a program that does what you'll be doing on a napkin at an interview.

`short(x)`: a number in a form that's convenient to say aloud: two significant digits with the suffix `K` (thousand), `M` (million) or `B` (billion). `1234` → `"1.2K"`, `45678` → `"46K"`, `3_400_000` → `"3.4M"`, `0.05787` → `"0.058"`, `7` → `"7"`, `0` → `"0"`. No unnecessary zeros: `2000` → `"2K"`. If rounding gives a thousand, move on to the next suffix: `999_600` → `"1M"`. A hint: `f"{x:.2g}"` rounds, and `:g` prints without zeros.

`estimate(spec)`: a dictionary:

- `requests`: requests a day, `users * per_user`;
- `peak`: requests a second at the peak: the average for a day of 86,400 seconds, multiplied by `spec["peak"]`;
- `at_once`: how many requests are being processed at the same time at the peak: `peak * seconds` (Little's law), rounded up to a whole number;
- `tokens_a_minute`: tokens a minute at the peak, input and output, over all `calls` of the model in a request;
- `dollars`: for 30 days. Prices are for a million tokens; the share `cached` of the input tokens costs `price_cached`, the rest costs `price_in`. If `batch` is `True`, everything is at half the price;
- `index_gb`: `documents * chunks * dims * 4` bytes in billions, multiplied by 1.5 for the graph and the texts.

`levers(spec, changes)`: `changes` is a dictionary: the name of an improvement → new values of the fields. A list of triples `(name, dollars saved a month, the share of the bill)`, by decreasing savings; those that save nothing aren't included. The share has 2 decimal places.

`all_together(spec, changes)`: the bill if all the improvements are applied, in the order of the dictionary.

## Expected output

```text
short: ['1.2K', '46K', '3.4M', '0.058', '7', '0', '2K', '1M', '120', '86K', '2.5B', '0.4']
support: {'requests': '200K', 'peak': '12', 'at_once': 70, 'tokens_a_minute': '2.3M', 'dollars': '81K', 'index_gb': '0.61'}
invoices: {'requests': '99K', 'peak': '1.1', 'at_once': 23, 'tokens_a_minute': '340K', 'dollars': '40K', 'index_gb': '0'}
a small model: 73K dollars, 90%
a cache for the beginning of the prompt: 34K dollars, 42%
three chunks instead of eight: 18K dollars, 22%
shorter answers: 9K dollars, 11%
three together: 31K | if the savings were simply added up: 20K
the specification is the same: True
```
