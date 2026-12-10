Налаштуйте **OpenTelemetry Collector** (`otel-collector.yaml`):

1. Він приймає **OTLP** обома протоколами: `grpc` на `0.0.0.0:4317` і `http` на `0.0.0.0:4318`.
2. Процесори: **`memory_limiter`** (`check_interval: 1s`, `limit_mib: 400`), **`attributes/clean`**, який **видаляє** атрибут `http.request.header.authorization` (щоб токени не потрапляли у сховище), і **`batch`**.
3. Трейси йдуть у **Tempo**: експортер `otlp/tempo`, `endpoint: tempo:4317`, без TLS (`tls: insecure: true`).
4. Метрики йдуть у **Prometheus**: експортер `prometheus`, `endpoint: 0.0.0.0:8889`.
5. Два конвеєри, `traces` і `metrics`, обидва приймають `otlp`. Порядок процесорів: `memory_limiter` **перший**, `batch` **останній**; трейси ще проходять через `attributes/clean`.
