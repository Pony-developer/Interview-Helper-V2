Запустіть Redis, який зберігає дані на диску:

1. **Headless Service** `redis` (`clusterIP: None`), порт `6379`, для подів `app: redis`.
2. **StatefulSet** `redis` (`apps/v1`), одна репліка, `serviceName: redis`, поди з міткою `app: redis`.
3. Контейнер `redis`: образ `redis:7-alpine`, порт `6379`, запускається з аргументами `--appendonly yes` (щоб дані писалися на диск).
4. Пароль: змінна середовища `REDIS_PASSWORD` із Secret `redis-auth`, ключ `password`.
5. **`volumeClaimTemplates`**: запит `data`, режим `ReadWriteOnce`, `5Gi`; під'єднано до `/data`.
6. Ліміт пам'яті `256Mi`.
