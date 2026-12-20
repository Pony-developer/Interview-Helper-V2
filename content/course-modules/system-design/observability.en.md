A design isn't finished until you can tell whether it's working. Observability is the ability to understand the internal state of a system from the data it emits, especially for problems nobody predicted. Mentioning it unprompted in an interview is a strong senior signal.

## The three pillars

| Signal | What it is | Good for | Cost driver |
| --- | --- | --- | --- |
| **Metrics** | numeric time series with labels (`http_requests_total{route="/orders", status="500"}`) | dashboards, alerts, trends, capacity | number of series (label cardinality) |
| **Logs** | timestamped records of discrete events, ideally structured (JSON) | details of what happened to one request or entity | volume |
| **Traces** | the path of one request through all services, as a tree of timed **spans** | latency breakdown, dependencies, where errors start | volume (so they're sampled) |

Plus **profiles** (continuous CPU/memory profiling) and **events** (deploys, config changes) overlaid on dashboards.

## Metrics

Types: **counters** (only go up: requests, errors), **gauges** (current value: queue depth, memory), **histograms** (distributions: latency buckets, enabling percentiles).

What to measure:

- **RED** for request-driven services: **R**ate, **E**rrors, **D**uration.
- **USE** for resources: **U**tilisation, **S**aturation (queueing), **E**rrors.
- The **four golden signals**: latency, traffic, errors, saturation.
- Business metrics: orders per minute, sign-ups, payment success rate. They often detect problems that technical metrics miss.

**Percentiles, not averages.** If p50 is 80 ms and p99 is 2 s, 1 in 100 requests is terrible, and a page that makes 30 backend calls hits that tail most of the time. Averages hide this. Note that percentiles can't be averaged across servers; aggregate histograms instead.

**Cardinality**: a label with user IDs creates millions of series and can bring down the metrics system. Keep labels bounded (route, status class, region); put high-cardinality data in logs and traces.

Tools: Prometheus + Grafana, Datadog, Azure Monitor, CloudWatch, OpenTelemetry metrics.

## Logs

- **Structured** (JSON with fields), not free text, so you can filter and aggregate.
- Include: timestamp, level, service, version, **trace ID**, request ID, tenant/user ID (where allowed), and the event's fields.
- Levels used consistently; don't log every successful request at high volume unless you need it (sample, or use metrics).
- **Never log secrets or sensitive personal data** (passwords, tokens, card numbers); mask by default.
- Centralise: agents ship logs to Elasticsearch/OpenSearch, Loki, Splunk, Azure Log Analytics. Set retention by value (debug logs for days, audit logs for years).

## Distributed tracing

Each incoming request gets a **trace ID**; each operation (HTTP call, DB query, queue publish) is a **span** with a start, duration, attributes and parent. The context propagates in headers (W3C `traceparent`) and in message metadata across queues.

- Answers "why was this request slow?" in seconds: the waterfall shows the slow span.
- Reveals the real dependency graph.
- **Sampling**: head-based (decide at the start, e.g. 1%) is cheap; tail-based (decide after seeing the trace, keep all errors and slow traces) is smarter but needs a collector that buffers traces.

**OpenTelemetry** is the vendor-neutral standard for emitting all three signals; backends include Jaeger, Tempo, Zipkin, Honeycomb, Datadog, Application Insights.

## Correlation

The power comes from linking: a latency spike on a dashboard → exemplar traces from that minute → the slow span → the logs of that span by trace ID → the deploy marker that preceded it.

## Health checks and synthetic monitoring

- **Liveness/readiness** endpoints for orchestrators and load balancers.
- **Synthetic checks**: scripted requests from outside (several regions) that exercise key journeys (log in, search, check out) every minute; they detect outages even with no real traffic.
- **Real user monitoring (RUM)**: performance measured in users' browsers and apps.

## Observability for async systems

Queues hide failures: requests succeed but work piles up. Monitor **consumer lag**, **age of the oldest message**, processing rate, DLQ size, and end-to-end latency (event created → processed).

## In an interview

"Every service emits OpenTelemetry metrics, structured logs and traces. Dashboards show RED metrics per endpoint and business KPIs (orders/min, payment success rate); queues are monitored by lag and oldest-message age. We alert on SLO burn rates, not on CPU. Trace IDs flow through HTTP headers and Kafka headers so we can follow an order from the API to the email worker."
