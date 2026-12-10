## Where logs are kept

| | Elasticsearch / OpenSearch | Loki |
| --- | --- | --- |
| Indexes | every word | only labels (`app`, `level`) |
| Searching for any word | instant | scans the text |
| Cost | high | several times lower |
| Chosen when | searching and analytics are important | logs are for debugging, Grafana is already there |

The way logs travel is the same everywhere: an application writes to **stdout** → an agent on each node (Alloy, Fluent Bit, Vector) collects → storage.

```text
 {app="orders", level="error"} |= "timeout" | json | durationMs > 1000
```

This is LogQL: choose a stream by its labels, then filter the text. The rule for labels is the same as in Prometheus: **few values**. `user_id` isn't a label.

## Cost and retention

Logs are often the most expensive part of monitoring. How to save:

- `INFO` in production, `DEBUG` only for a short time.
- Don't log successful health checks: they may be half of everything.
- 14–30 days in quick storage, then S3, then deletion.
- Anything you want to **count** should be a metric, not a log line.

## A dashboard that helps at 3 a.m.

A bad one: forty graphs "just in case". A good one answers from top to bottom:

```text
 ┌──────────────────────────────────────────────────┐
 │ 1. Are users all right?   SLO 99.94 %  ✓         │
 ├───────────────┬───────────────┬──────────────────┤
 │ requests/s    │ errors %      │ p50 / p95 / p99  │  2. RED
 ├───────────────┴───────────────┴──────────────────┤
 │ CPU, memory, connections, queue                  │  3. why (USE)
 ├──────────────────────────────────────────────────┤
 │ dependencies: database, Redis, payments          │  4. who's to blame
 └──────────────────────────────────────────────────┘
      ▲ vertical lines = deployments
```

Rules:

- **One dashboard per service**, all alike: in an incident there's no time to study.
- **Mark deployments**: half the answers are in those lines.
- Axes have units; red means bad, always.
- Keep dashboards **as code** in Git (JSON, Grafonnet, Terraform).

## A runbook

Every alert that wakes a person links to instructions:

```text
 # HighErrorRate

 What it means:   more than 5 % of requests fail; customers can't pay.
 Check first:     1. was there a deployment in the last hour? → roll back
                  2. the status page of the payment provider
                  3. database connections (link to the graph)
 How to mitigate: turn off the flag "new-checkout" (link)
 Whom to call:    the payments team, #payments-oncall
```

Written for somebody sleepy who sees the service for the first time. After every incident: did the runbook help? Correct it.
