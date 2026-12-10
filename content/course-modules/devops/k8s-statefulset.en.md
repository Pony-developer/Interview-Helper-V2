Run Redis with its data kept on disk:

1. A **headless Service** `redis` (`clusterIP: None`), port `6379`, for pods `app: redis`.
2. A **StatefulSet** `redis` (`apps/v1`), one replica, `serviceName: redis`, pods labelled `app: redis`.
3. The container `redis`: image `redis:7-alpine`, port `6379`, started with the arguments `--appendonly yes` (so that data is written to disk).
4. The password: an environment variable `REDIS_PASSWORD` from the Secret `redis-auth`, key `password`.
5. **`volumeClaimTemplates`**: the claim `data`, mode `ReadWriteOnce`, `5Gi`; mounted at `/data`.
6. A memory limit of `256Mi`.
