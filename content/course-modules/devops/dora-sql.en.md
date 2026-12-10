The table `deployments` records every production deployment of two services; `incidents` lists the failures some of them caused.

Build the DORA dashboard: **one row per service**, sorted by service, with these columns:

| Column | Meaning |
| --- | --- |
| `service` | service name |
| `deployments` | number of deployments |
| `lead_time_hours` | **median** hours from `committed_at` to `deployed_at`, rounded to 1 decimal |
| `failure_rate` | percent of deployments that caused an incident, rounded to 1 decimal |
| `mttr_minutes` | average minutes from `deployed_at` to `resolved_at` of the failures, rounded to a whole number |

Each deployment causes at most one incident.

Tip: `percentile_cont(0.5) WITHIN GROUP (ORDER BY x)` is the median, and `extract(epoch from a - b)` gives seconds. Cast to `numeric` before `round(x, 1)`.
