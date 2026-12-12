A terminal has no CSS. Write:

- `wrap(text, width)`: lines not longer than `width`, broken between words; a word longer than the width is cut into pieces;
- `table(rows)`: an array of arrays becomes aligned text. Columns are as wide as their longest value, separated by ` | `, numbers aligned right and the rest left, with a line of `-` and `+` under the header. No trailing spaces.

## Expected output

```text
JavaScript runs
in every browser
and on servers
too
[ 'Supercal', 'ifragili', 'stic is', 'long' ]
name   | city  | orders
-------+-------+-------
Ann    | Kyiv  |     12
Bohdan | Lviv  |      3
Eva    | Odesa |    120
```
