The table `requests_daily` holds the number of requests and errors of each service per day. The goals are in the table `slo`: a target of `99.90` means that at most 0.1 % of requests may fail during the period.

Print a report, **one row per service**, sorted by service:

| Column | Meaning |
| --- | --- |
| `service` | service |
| `availability` | percent of successful requests for the whole period, rounded to 3 decimals |
| `budget` | the error budget: how many errors the goal allows, rounded to a whole number |
| `budget_left_pct` | what percent of the budget is **left**, rounded to a whole number (negative if it's overspent) |
| `can_release` | `yes` if any budget is left, otherwise `no` |
