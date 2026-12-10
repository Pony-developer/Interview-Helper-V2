У Deployment в редакторі налаштування й пароль бази вписано прямо в маніфест. Винесіть їх:

1. Додайте **ConfigMap** `shop-config` із `LOG_LEVEL: info` і `CACHE_TTL: "300"` (значення має бути **рядком**).
2. У Deployment завантажте весь ConfigMap через **`envFrom`**.
3. Візьміть `DB_PASSWORD` із Secret `shop-secrets`, ключ `DB_PASSWORD`, через **`secretKeyRef`**. Secret уже є в кластері: не додавайте його у файл.
4. Відкритих значень у Deployment лишитися не повинно.
