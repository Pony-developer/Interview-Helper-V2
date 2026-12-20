Turn the assumptions about a service into the numbers you'd write on the whiteboard. Write `estimate(s)`, which returns an array of lines.

- A day has `86_400` seconds. **Read QPS** = `dailyActiveUsers × readsPerUserPerDay / 86400`, **write QPS** likewise with `writesPerUserPerDay`; round both **up** (`Math.ceil`). The peak is the average × `peakFactor`.
- **Read/write ratio**: reads per day ÷ writes per day, rounded (`Math.round`), printed as `N:1`.
- One write stores `avgObjectKB × 1000 + metadataBytes` bytes. **New data per day** = writes per day × that.
- **Storage** = new data per day × 365 × `retentionYears` × `replicas`.
- **Peak egress** = peak read QPS × `avgObjectKB × 1000` bytes per second.
- Print sizes with decimal units: divide by 1000 while the value is at least 1000 (up to `PB`) and show one decimal, e.g. `12.0 TB`. Units: `B`, `KB`, `MB`, `GB`, `TB`, `PB`.

Lines, in order:

```
Service: <name>
Read QPS: <avg> avg, <peak> peak
Write QPS: <avg> avg, <peak> peak
Read/write ratio: <N>:1
New data per day: <size>
Storage for <years> years x<replicas>: <size>
Peak egress: <size>/s
```

## Expected output

```text
Service: photo-sharing
Read QPS: 11575 avg, 34725 peak
Write QPS: 463 avg, 1389 peak
Read/write ratio: 25:1
New data per day: 12.0 TB
Storage for 5 years x3: 65.8 PB
Peak egress: 10.4 GB/s
```
