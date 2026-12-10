**Prometheus** — стандартна система моніторингу у світі Kubernetes. Вона збирає метрики, зберігає їх і перевіряє правила сповіщень. **Grafana** малює графіки.

## Як це працює: pull

Застосунки публікують метрики на `/metrics`, а Prometheus кожні 15–30 секунд приходить і забирає їх (**scrape**):

```text
# HELP http_requests_total Number of HTTP requests
# TYPE http_requests_total counter
http_requests_total{method="GET",status="200"} 10234
http_requests_total{method="GET",status="500"} 17
```

Приємний наслідок: якщо ціль не відповідає, Prometheus знає про це одразу (`up == 0`).

```yaml
scrape_configs:
  - job_name: shop-api
    scrape_interval: 15s
    static_configs:
      - targets: ["shop-api:3000"]
```

Для того, що не вміє публікувати метрики, є **експортери**: `node_exporter` (сервери), `postgres_exporter`, `blackbox_exporter` (перевіряє URL ззовні).

## Типи метрик

| Тип | Значення | Приклад |
| --- | --- | --- |
| **Counter** | лише зростає | кількість запитів |
| **Gauge** | росте й падає | пам'ять, довжина черги |
| **Histogram** | рахує значення за діапазонами | тривалість запитів, для перцентилів |

## PromQL

```promql
# запитів на секунду за останні 5 хвилин
rate(http_requests_total[5m])

# частка помилок
sum(rate(http_requests_total{status=~"5.."}[5m]))
  / sum(rate(http_requests_total[5m]))

# 95-й перцентиль тривалості
histogram_quantile(0.95,
  sum by (le) (rate(http_request_duration_seconds_bucket[5m])))

# диск заповниться протягом 4 годин
predict_linear(node_filesystem_avail_bytes[6h], 4 * 3600) < 0
```

Саме значення лічильника нічого не каже: завжди обгортайте його в `rate()`. Він також ураховує скидання лічильника після перезапуску.

## Кардинальність: головна пастка

Кожна комбінація міток — окремий часовий ряд. Мітка `status` дає десяток, а мітка `user_id` — мільйон, і Prometheus з'їдає всю пам'ять. **Ніколи не кладіть у мітки id користувачів, email чи повні URL.** Для цього є логи й трейси.

## Сповіщення

Prometheus обчислює правила, а **Alertmanager** групує їх, приглушує й надсилає в Slack, Telegram чи PagerDuty.

```yaml
groups:
  - name: shop
    rules:
      - alert: ShopDown
        expr: up{job="shop-api"} == 0
        for: 2m                      # тривало, а не на мить
        labels:
          severity: critical
        annotations:
          summary: "{{ $labels.instance }} is down"
          runbook_url: https://wiki.example.com/shop-down
```
