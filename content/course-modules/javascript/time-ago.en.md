Write `timeAgo(then, now)` for two timestamps in milliseconds:

| Difference | Text |
| --- | --- |
| less than a minute | `just now` |
| less than an hour | `N minutes ago` |
| less than a day | `N hours ago` |
| less than 30 days | `N days ago` |
| more | the date as `YYYY-MM-DD` (UTC) |

Round down. One unit is written without `s` (`1 minute ago`), but exactly one day is `yesterday`. A moment in the future gives `in the future`.

## Expected output

```text
just now
just now
1 minute ago
59 minutes ago
1 hour ago
23 hours ago
yesterday
2 days ago
29 days ago
2026-04-20
in the future
```
