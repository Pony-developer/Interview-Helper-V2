Розгорніть моніторинг магазину однією командою. Напишіть `compose.yaml`:

1. **`prometheus`**: образ `prom/prometheus:v3.5.0`; файл `./prometheus.yml` змонтовано **лише для читання** в `/etc/prometheus/prometheus.yml`; дані — у томі `prom-data` в `/prometheus`; метрики зберігаються **15 днів** (`command` із `--storage.tsdb.retention.time=15d`; оскільки ви замінюєте команду, збережіть і `--config.file=/etc/prometheus/prometheus.yml`).
2. **`grafana`**: образ `grafana/grafana:12.1.0`; порт **3000**, відкритий **лише на цій машині** (`127.0.0.1:3000:3000`); пароль адміністратора береться з `${GRAFANA_PASSWORD}` (змінна `GF_SECURITY_ADMIN_PASSWORD`); дані — у томі `grafana-data` в `/var/lib/grafana`; стартує після `prometheus`.
3. **`node-exporter`**: образ `prom/node-exporter:v1.9.1`, без опублікованих портів.
4. Prometheus теж не публікує портів.
5. Усі три перезапускаються `unless-stopped`, обидва томи оголошено.
