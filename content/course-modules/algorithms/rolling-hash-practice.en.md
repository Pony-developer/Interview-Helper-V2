Polynomial rolling hashes modulo the prime `Mod` with base `Base`.

1. `RabinKarp(text, pattern)`: the first index of the pattern, or −1 (0 for an empty pattern). Compute the hash of the pattern and of the first window, plus `power = Base^(m−1) % Mod`. At each position, if the hashes are equal, **confirm** with `string.CompareOrdinal(text, start, pattern, 0, m)`. To slide the window: subtract `text[start] * power`, add `Mod` before taking `%` so the value stays non-negative, multiply by `Base`, and add the entering character.
2. `Repeated(s, k)`: every substring of length `k` that occurs more than once, each reported once, in the order of their first occurrence (the classic "repeated DNA sequences" with k = 10). Slide a rolling hash over `s`; keep a `Dictionary<long, int>` from a hash to the first start with that hash. When a hash is seen again, confirm the characters and report the substring the first time only.

## Expected output

```text
10 3 -1 0
AAAAACCCCC,CCCCCAAAAA
AAAAAAAAAA
0
7 4
```
