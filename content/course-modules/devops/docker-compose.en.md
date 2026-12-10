Real applications are several containers: an API, a database, a cache. **Docker Compose** describes them all in one YAML file and starts them with one command.

```yaml
services:
  api:
    build: .
    ports:
      - "8080:3000"
    environment:
      DATABASE_URL: postgres://shop:${DB_PASSWORD}@db:5432/shop
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:17
    environment:
      POSTGRES_USER: shop
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: shop
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U shop"]
      interval: 5s
      retries: 10

volumes:
  pgdata:
```

Compose creates one network for the project, so `api` reaches the database at the host name **`db`**, the service name. `${DB_PASSWORD}` is taken from a `.env` file next to it, which stays out of Git.

## Commands

```bash
docker compose up -d --build   # build and start everything
docker compose ps
docker compose logs -f api
docker compose exec db psql -U shop
docker compose down            # stop and remove containers and the network
docker compose down -v         # …and the volumes: the DATA is deleted
```

The old `docker-compose` (with a hyphen) is the retired first version. The `version:` line at the top of old files is no longer needed.

## depends_on isn't enough

Plain `depends_on: [db]` waits until the database container **starts**, not until PostgreSQL is **ready** for connections. Hence the classic race: the API crashes on first start. The cure is a `healthcheck` plus `condition: service_healthy`, as above. Even better, make the application retry its connection, because a database can disappear later too.

## Several environments

Settings shared by everyone go in `compose.yaml`; `compose.override.yaml` is applied automatically on top and fits local development (mounting the source, debug ports). For another set choose files explicitly:

```bash
docker compose -f compose.yaml -f compose.prod.yaml up -d
```

**Profiles** switch optional services on: a service with `profiles: [tools]` starts only with `--profile tools`.

## When is Compose the right tool?

Great for local development, integration tests in CI and small single-server deployments. It works on **one machine**: no automatic failover, no scaling across servers, no rolling updates. For those there is Kubernetes.
