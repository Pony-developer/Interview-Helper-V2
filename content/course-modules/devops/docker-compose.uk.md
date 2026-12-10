Справжні застосунки складаються з кількох контейнерів: API, база, кеш. **Docker Compose** описує їх усі в одному YAML-файлі й запускає однією командою.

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

Compose створює одну мережу на проєкт, тож `api` знаходить базу за іменем хоста **`db`**, тобто за назвою сервісу. `${DB_PASSWORD}` береться з файлу `.env` поруч, який не потрапляє в Git.

## Команди

```bash
docker compose up -d --build   # зібрати й запустити все
docker compose ps
docker compose logs -f api
docker compose exec db psql -U shop
docker compose down            # зупинити й видалити контейнери та мережу
docker compose down -v         # …і томи: ДАНІ буде видалено
```

Старий `docker-compose` (з дефісом) — це перша версія, що вийшла з ужитку. Рядок `version:` угорі старих файлів більше не потрібен.

## Самого depends_on замало

Простий `depends_on: [db]` чекає, доки контейнер бази **запуститься**, а не доки PostgreSQL буде **готовий** приймати з'єднання. Звідси класична гонка: API падає під час першого старту. Ліки — `healthcheck` разом із `condition: service_healthy`, як вище. А ще краще — навчити застосунок повторювати з'єднання, бо база може зникнути й пізніше.

## Кілька середовищ

Спільні налаштування лежать у `compose.yaml`; `compose.override.yaml` накладається автоматично й підходить для локальної розробки (монтування коду, порти для налагодження). Інший набір вибирають явно:

```bash
docker compose -f compose.yaml -f compose.prod.yaml up -d
```

**Профілі** вмикають необов'язкові сервіси: сервіс із `profiles: [tools]` стартує лише з `--profile tools`.

## Коли Compose доречний

Чудовий для локальної розробки, інтеграційних тестів у CI та невеликих розгортань на одному сервері. Він працює на **одній машині**: без автоматичного перемикання після збою, масштабування на кілька серверів і поступових оновлень. Для цього є Kubernetes.
