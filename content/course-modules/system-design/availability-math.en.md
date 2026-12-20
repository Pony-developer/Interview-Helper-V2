A system is described as a tree. A leaf has a `name` and an `availability` (e.g. `0.999`). A group has a `type`, `"series"` (the request needs every part) or `"parallel"` (the request succeeds if any part works), and `parts`.

Write `report(system)`, where `system` is a series group, returning these lines:

- for each top-level part: `<name>: <availability>`;
- `System: <availability>` for the whole tree;
- `Downtime per year: <minutes> min`: `(1 − availability) × 365 × 24 × 60`, rounded with `Math.round`;
- `Weakest link: <name>`: the top-level part with the lowest availability (the first one on a tie).

Formulas: series `A1 × A2 × …`; parallel `1 − (1 − A1) × (1 − A2) × …`. Print availabilities as percentages with four decimals: `(a * 100).toFixed(4) + "%"`.

## Expected output

```text
dns: 99.9900%
load balancer pair: 99.9999%
app servers: 99.9999%
database: 99.9500%
System: 99.9398%
Downtime per year: 316 min
Weakest link: database
```
