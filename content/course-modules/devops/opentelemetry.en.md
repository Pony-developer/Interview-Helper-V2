A user presses "Buy", the request passes six services and takes four seconds. Where did the time go? Logs of six services won't answer quickly. A **trace** will.

## Trace and span

```text
 trace 4bf92f35                                              4.0 s
 ├─ gateway            ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇  4.0 s
 │  └─ orders           ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇    3.8 s
 │     ├─ stock          ▇▇                                   0.2 s
 │     └─ payments           ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇      3.4 s
 │        └─ SQL: SELECT …   ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇        3.2 s  ← here
```

A **trace** is the whole path; a **span** is one step: a name, a start, a duration, attributes. Spans know their parent, so they form a tree.

## How services know it's the same request

The first one invents a `trace-id` and passes it on in a header:

```text
traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
              │   └─ trace-id                      └─ parent span    └─ sampled
```

It's called **context propagation**. If one service in the middle doesn't pass the header, the trace breaks in two: the commonest problem with tracing. Queues need it too: put the header into the message's properties.

## OpenTelemetry

A vendor-neutral standard. Usually not a line of code is needed: **auto-instrumentation** catches HTTP, SQL and Redis calls.

```bash
npm install @opentelemetry/auto-instrumentations-node
export OTEL_SERVICE_NAME=orders
export OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4318
node --require @opentelemetry/auto-instrumentations-node/register server.js
```

Add your own span around important business steps, with attributes such as `order.id` or `payment.provider`. They may have high cardinality, unlike labels of metrics.

## The Collector

```text
 applications ──OTLP──► Collector ──► Tempo / Jaeger   (traces)
                        receive       Prometheus        (metrics)
                        process       Loki              (logs)
                        export
```

It stands between the applications and storage: it batches, retries, removes secrets, adds attributes, and lets you change the vendor without touching the applications.

Always put `memory_limiter` first among the processors, and `batch` last.

## Sampling

Keeping every trace is expensive.

| | How | Plus | Minus |
| --- | --- | --- | --- |
| **Head** | decide at the start: keep 5 % | simple, cheap | an error may fall into the other 95 % |
| **Tail** | wait for the end, keep the slow and failed ones | exactly what's interesting | the Collector keeps everything in memory for a while |

## Three pillars, joined together

Write the `trace_id` into every log line. Then in Grafana: a spike on a graph → an example trace (**exemplar**) → the logs of precisely this request. Three clicks instead of an hour.
