Nginx's log is loaded into the table `access_log`. During the night the site was slow. Find out who did it.

Print **one row per IP address** that looks suspicious: it made **more than 10 requests within some single minute**, or more than **half** of its answers (over all its requests, and there are at least 5) were errors 401 or 404.

| Column | Meaning |
| --- | --- |
| `ip` | address |
| `requests` | requests in all |
| `peak_per_minute` | the largest number of requests within one calendar minute |
| `error_pct` | percent of 401 and 404 answers, a whole number |
| `reason` | `flood` if the peak is above 10, otherwise `scan` |

Sort by the number of requests, the largest first.

Tip: `date_trunc('minute', at)`.
