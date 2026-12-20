Turn a sample of request logs into an SLO report. Each request has a latency `ms` and an HTTP `status`. Write `report(requests, slo)` returning these lines:

1. `requests: <n>`
2. `p50=<v> p90=<v> p99=<v> max=<v>`: percentiles by the **nearest-rank** method: sort latencies ascending; the p-th percentile is the value at position `ceil(p / 100 × n)` (counting from 1).
3. `availability: <a> (SLO <s>) <OK|BREACH>`: `a` is the share of requests with status below 500.
4. `under <latencyMs> ms: <f> (SLO <t>) <OK|BREACH>`: `f` is the share of requests faster than `slo.latencyMs` (strictly less), compared with `slo.latencyTarget`.
5. `error budget used: <p>%`: `(1 − a) / (1 − slo.availability) × 100`, rounded with `Math.round`.

Print shares as percentages with two decimals: `(x * 100).toFixed(2) + "%"`. A value meets its SLO if it is greater than or equal to the target.

## Expected output

```text
requests: 20
p50=120 p90=450 p99=3000 max=3000
availability: 85.00% (SLO 99.00%) BREACH
under 300 ms: 80.00% (SLO 90.00%) BREACH
error budget used: 1500%
```
