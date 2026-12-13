Implement the **Knuth–Morris–Pratt** search.

1. `PrefixFunction(pattern)`: `lps[i]` is the length of the longest proper prefix of `pattern[0..i]` that is also its suffix. Keep `len`, the length of the current border. If `pattern[i] == pattern[len]`, the border grows: `lps[i] = ++len` and move on. Otherwise, if `len > 0`, fall back to the next shorter border, `len = lps[len − 1]`, and try again **without** moving `i`; if `len` is 0, `lps[i] = 0` and move on.
2. `FindAll(text, pattern)`: every index where the pattern starts, overlapping ones too. Walk the text with `i` and the pattern with `j`: on a match advance both, and when `j` reaches the pattern's length record `i − j` and continue from `j = lps[j − 1]`. On a mismatch with `j > 0`, set `j = lps[j − 1]` and keep `i`; with `j == 0`, advance `i`. An empty pattern or one longer than the text gives no matches.

The last test (a million characters and a 1 000-character pattern) is a worst case for the naive search in the starter.

## Expected output

```text
0 0 1 2 0 1 2 3 4
0 1 2 3 | 0 0 0 0
2 9
0 1 2 3
[] []
999001
```
