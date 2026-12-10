The Deployment in the editor has its settings and the database password written straight into it. Move them out:

1. Add a **ConfigMap** `shop-config` with `LOG_LEVEL: info` and `CACHE_TTL: "300"` (the value must be a **string**).
2. In the Deployment load the whole ConfigMap with **`envFrom`**.
3. Take `DB_PASSWORD` from the Secret `shop-secrets`, key `DB_PASSWORD`, using **`secretKeyRef`**. The Secret already exists in the cluster: don't add it to the file.
4. The plain values must be gone from the Deployment.
