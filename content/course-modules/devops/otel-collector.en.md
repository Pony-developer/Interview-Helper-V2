Configure an **OpenTelemetry Collector** (`otel-collector.yaml`):

1. It receives **OTLP** by both protocols: `grpc` on `0.0.0.0:4317` and `http` on `0.0.0.0:4318`.
2. Processors: **`memory_limiter`** (`check_interval: 1s`, `limit_mib: 400`), **`attributes/clean`**, which **deletes** the attribute `http.request.header.authorization` (so that tokens don't get into storage), and **`batch`**.
3. Traces go to **Tempo**: the exporter `otlp/tempo`, `endpoint: tempo:4317`, without TLS (`tls: insecure: true`).
4. Metrics go to **Prometheus**: the exporter `prometheus`, `endpoint: 0.0.0.0:8889`.
5. Two pipelines, `traces` and `metrics`, both receiving `otlp`. The processors' order: `memory_limiter` **first**, `batch` **last**; traces also pass through `attributes/clean`.
