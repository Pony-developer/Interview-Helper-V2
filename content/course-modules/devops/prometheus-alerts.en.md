Write two Prometheus alert rules in the group `shop`:

1. **`HighErrorRate`**: more than **5 %** of the requests over the last 5 minutes failed. The counter is `http_requests_total`, errors have `status=~"5.."`. Divide the `rate` of errors by the `rate` of all requests.
   - it must last **10 minutes** before it fires;
   - label `severity: critical`.
2. **`SlowRequests`**: the **95th percentile** of the duration is over **1 second**. The histogram is `http_request_duration_seconds_bucket`.
   - it must last **15 minutes**;
   - label `severity: warning`.

Both have annotations `summary` (any text) and `runbook_url` (any address beginning with `https://`).
