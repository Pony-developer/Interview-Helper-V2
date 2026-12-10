Describe a small shop in `compose.yaml`: an API, a PostgreSQL database and a Redis cache.

1. **`db`**: image `postgres:17`; `POSTGRES_PASSWORD` comes from the variable `${DB_PASSWORD}`; the data is kept in a **named volume** `pgdata` mounted at `/var/lib/postgresql/data`; no ports are published.
2. `db` has a **healthcheck** that uses `pg_isready`.
3. **`cache`**: image `redis:7-alpine`.
4. **`api`**: built from the current folder; port `8080` on the host leads to `3000` in the container.
5. `api` gets `DATABASE_URL`, pointing at host `db` (port 5432), and `REDIS_URL`, pointing at host `cache`.
6. `api` starts only when `db` is **healthy**.
7. `api` restarts `unless-stopped`.
8. The volume `pgdata` is declared.

Don't write the password itself anywhere in the file.
