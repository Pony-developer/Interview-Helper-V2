**Monitoring** answers questions known in advance: "is the CPU above 90 %?". **Observability** lets you ask new ones: "why is checkout slow only for customers from Poland with more than ten items?".

## Three pillars

| | What | Answers | Tools |
| --- | --- | --- | --- |
| **Metrics** | numbers over time | *Is something wrong?* | Prometheus, Grafana |
| **Logs** | records of events | *What exactly happened?* | Loki, Elasticsearch |
| **Traces** | the path of one request through services | *Where?* | Jaeger, Tempo |

A typical investigation: a **metric** raises an alarm (5 % errors) → a **trace** shows that the payment service is slow → its **logs** say "connection pool exhausted".

## What to measure

**The four golden signals** (Google SRE), for any service:

1. **Latency**: how long requests take. Successful and failed ones separately.
2. **Traffic**: how many requests.
3. **Errors**: what share fails.
4. **Saturation**: how full it is (memory, queue, connections).

Two shorter formulas: **RED** (Rate, Errors, Duration) for services, **USE** (Utilization, Saturation, Errors) for resources.

## Percentiles, not averages

Ninety-nine requests took 100 ms and one took 10 s. The average is 199 ms: "all is well". But someone waited ten seconds.

- **p50** (median): half of the requests are faster.
- **p95, p99**: the slowest 5 % and 1 %. These are the users who leave.

With 50 requests per page, about 40 % of page views hit at least one request from the slowest 1 %.

## OpenTelemetry

**OpenTelemetry** (OTel) is an open standard and a set of libraries that collect all three kinds of data and send them to any system. The application is instrumented once, and the vendor can be changed later.

```text
 app + OTel SDK ──► OTel Collector ──► Prometheus / Tempo / Loki / Datadog …
```

Each request gets a **trace ID**, passed along in the `traceparent` header. Write it into every log line, and you can go from a trace to its logs in one click.

## Logs: good manners

- **Structured** (JSON), not free text: they can be searched by field.
- To **stdout**, not to files in the container.
- Levels: `ERROR` (someone must look), `WARN`, `INFO` (business events), `DEBUG` (off in production).
- **Never** passwords, tokens, card numbers or personal data.

```json
{"ts":"2026-03-02T10:15:04Z","level":"error","msg":"payment declined","orderId":812,"traceId":"4bf92f35","durationMs":2310}
```
