Implement three load-balancing algorithms. `createBalancer(strategy, servers)` returns an object with `pick()`, which returns the name of the chosen server, and `release(name)`, which tells the balancer that a request on that server has finished.

- `"round-robin"`: servers in order, wrapping around: `a b c a b c …`. Weights are ignored.
- `"weighted"`: **smooth weighted round robin**. Each server keeps a `current` value starting at 0. On every pick, add each server's `weight` to its `current`, choose the server with the largest `current` (the first one on a tie), then subtract the total of all weights from the chosen server's `current`.
- `"least-connections"`: choose the server with the fewest active requests (the first one in the list on a tie) and count one more active request on it. `release(name)` counts one less (never below 0). The other strategies may ignore `release`.

## Expected output

```text
round-robin:  a b c a b c a
weighted:     a a b a c a a
least-conn:   a b c a a c b
```
