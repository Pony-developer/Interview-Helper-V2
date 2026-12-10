A load test was run in three steps: 50, 100 and 200 users. The table `samples` holds every request: how long it took and what status it returned.

Print **one row per step**, sorted by number of users:

| Column | Meaning |
| --- | --- |
| `users` | number of users |
| `requests` | number of requests |
| `avg_ms` | average duration, a whole number |
| `p95_ms` | 95th percentile of duration (`percentile_cont`), a whole number |
| `error_pct` | percent of answers with status 500 or higher, 1 decimal |
| `verdict` | `pass` if p95 is below 500 ms **and** errors are below 1 %, otherwise `fail` |

Look how well the average hides the trouble.
