Set up monitoring for the shop with one command. Write `compose.yaml`:

1. **`prometheus`**: image `prom/prometheus:v3.5.0`; the file `./prometheus.yml` is mounted **read-only** at `/etc/prometheus/prometheus.yml`; data is kept in the volume `prom-data` at `/prometheus`; metrics are stored for **15 days** (a `command` with `--storage.tsdb.retention.time=15d`; as you're replacing the command, also keep `--config.file=/etc/prometheus/prometheus.yml`).
2. **`grafana`**: image `grafana/grafana:12.1.0`; port **3000**, open **only on this machine** (`127.0.0.1:3000:3000`); the administrator's password comes from `${GRAFANA_PASSWORD}` (variable `GF_SECURITY_ADMIN_PASSWORD`); data in the volume `grafana-data` at `/var/lib/grafana`; starts after `prometheus`.
3. **`node-exporter`**: image `prom/node-exporter:v1.9.1`, no published ports.
4. Prometheus publishes no ports either.
5. All three restart `unless-stopped`, and both volumes are declared.
