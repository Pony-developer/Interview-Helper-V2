All alerts go to one chat. At night nobody reads it, and by day nobody believes it. Set up **Alertmanager** routing:

1. By default alerts go to the receiver **`chat`**, grouped by `alertname` and `service`, with a reminder no more than every **4 hours** (`repeat_interval`).
2. Alerts with `severity="critical"` go to the receiver **`pager`** (a child route with `matchers`).
3. Alerts with `severity="info"` go to **`blackhole`**, a receiver that does nothing.
4. The receiver `chat` has `slack_configs` with the channel `#alerts`; the address is read from a **file**: `api_url_file: /etc/alertmanager/slack-url`.
5. The receiver `pager` has `pagerduty_configs`; the key is read from the file too: `routing_key_file`.
6. **Inhibition**: while a `critical` alert is active, `warning` alerts of the same `service` are silent (`inhibit_rules`).
