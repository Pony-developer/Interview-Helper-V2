The sign-up page checks whether a username is taken. Before asking the database, check a **Bloom filter**: "definitely free" answers need no database call.

Write `createBloom(m, k)` with a bit array of `m` bits and `k` hash positions per item, using the given `hash1` and `hash2`:

- positions of an item: `h1 = hash1(item)`, `h2 = (hash2(item) | 1) >>> 0` (odd, and unsigned: `| 1` alone gives a signed 32-bit number), and for `i` from `0` to `k − 1` the position is `(h1 + i × h2) % m`;
- `add(item)` sets the bits at all positions;
- `mightContain(item)` returns `true` only if all of them are set;
- `bitsSet()` returns how many bits are 1.

Also write `expectedRate(m, k, n)`, the theoretical false-positive rate after `n` insertions: `(1 − e^(−k·n/m))^k`.

The program inserts 200 taken names, checks a few names, confirms there are no false negatives, and measures the false-positive rate on 1,000 names that were never added.

## Expected output

```text
bits set: 665 of 2000
user0: maybe taken
user693: maybe taken
user1393: maybe taken
alice: definitely free
user5: definitely free
false negatives: 0
false positives: 12 of 1000
expected rate: 1.2%
```
