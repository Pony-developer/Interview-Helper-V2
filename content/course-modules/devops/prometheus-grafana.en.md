**Prometheus** is the standard monitoring system in the Kubernetes world. It collects metrics, stores them and checks alert rules. **Grafana** draws the graphs.

## How it works: pull

Applications publish metrics at `/metrics`, and every 15–30 seconds Prometheus comes and takes them (**scrape**):

```text
# HELP http_requests_total Number of HTTP requests
# TYPE http_requests_total counter
http_requests_total{method="GET",status="200"} 10234
http_requests_total{method="GET",status="500"} 17
```

A pleasant side effect: if a target doesn't answer, Prometheus knows at once (`up == 0`).

```yaml
scrape_configs:
  - job_name: shop-api
    scrape_interval: 15s
    static_configs:
      - targets: ["shop-api:3000"]
```

Things that can't publish metrics themselves have **exporters**: `node_exporter` (servers), `postgres_exporter`, `blackbox_exporter` (checks URLs from outside).

## Types of metrics

| Type | Meaning | Example |
| --- | --- | --- |
| **Counter** | only grows | number of requests |
| **Gauge** | goes up and down | memory, queue length |
| **Histogram** | counts values by ranges | request duration, for percentiles |

## PromQL

```promql
# requests per second over the last 5 minutes
rate(http_requests_total[5m])

# share of errors
sum(rate(http_requests_total{status=~"5.."}[5m]))
  / sum(rate(http_requests_total[5m]))

# 95th percentile of duration
histogram_quantile(0.95,
  sum by (le) (rate(http_request_duration_seconds_bucket[5m])))

# disk will be full within 4 hours
predict_linear(node_filesystem_avail_bytes[6h], 4 * 3600) < 0
```

The value of a counter by itself is useless: always wrap it in `rate()`. It also handles the counter's reset after a restart.

## Cardinality: the main trap

Every combination of labels is a separate time series. The label `status` gives ten; the label `user_id` gives a million, and Prometheus runs out of memory. **Never put user IDs, emails or full URLs into labels.** That's what logs and traces are for.

## Alerts

Prometheus evaluates rules; **Alertmanager** groups, silences and sends them to Slack, Telegram or PagerDuty.

```yaml
groups:
  - name: shop
    rules:
      - alert: ShopDown
        expr: up{job="shop-api"} == 0
        for: 2m                      # lasting, not a blip
        labels:
          severity: critical
        annotations:
          summary: "{{ $labels.instance }} is down"
          runbook_url: https://wiki.example.com/shop-down
```
