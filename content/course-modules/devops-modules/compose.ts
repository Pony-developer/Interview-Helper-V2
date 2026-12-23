import type { ModuleDef } from "../types";
import { configPractice, L, lecture, q, quiz } from "./shared";

export const composeModule: ModuleDef = {
  slug: "compose-registries",
  title: L("Docker Compose and registries", "Docker Compose і реєстри"),
  slides: [
    lecture("docker-compose", L("Several containers with Compose", "Кілька контейнерів із Compose")),
    configPractice({
      slug: "compose-stack",
      title: L("Practice: API, database and cache", "Практика: API, база та кеш"),
      file: "compose.yaml",
      format: "yaml",
      starter: `services:
  api:
    build: .

  db:
    image: postgres:17
`,
      solution: `services:
  api:
    build: .
    restart: unless-stopped
    ports:
      - "8080:3000"
    environment:
      DATABASE_URL: postgres://postgres:\${DB_PASSWORD}@db:5432/postgres
      REDIS_URL: redis://cache:6379
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:17
    environment:
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      retries: 10

  cache:
    image: redis:7-alpine

volumes:
  pgdata:
`,
      checks: [
        ["db", "`db` is `postgres:17` and publishes no ports", "`db` — це `postgres:17` без опублікованих портів", { path: "services.db.image", re: "^postgres:17" }, { path: "services.db.ports", exists: false }],
        ["password", "`POSTGRES_PASSWORD` comes from `${DB_PASSWORD}`", "`POSTGRES_PASSWORD` береться з `${DB_PASSWORD}`", { path: "services.db.environment.@env", re: "^POSTGRES_PASSWORD=\\$\\{DB_PASSWORD(:[?-].*)?\\}$" }],
        ["volume", "The named volume `pgdata` is mounted and declared", "Іменований том `pgdata` під'єднано й оголошено", { path: "services.db.volumes.*", re: "pgdata(:|.*target.*)/var/lib/postgresql/data" }, { path: "volumes.@names", eq: "pgdata" }],
        ["health", "`db` has a healthcheck with `pg_isready`", "`db` має healthcheck із `pg_isready`", { path: "services.db.healthcheck.test", re: "pg_isready" }],
        ["cache", "`cache` is `redis:7-alpine`", "`cache` — це `redis:7-alpine`", { path: "services.cache.image", eq: "redis:7-alpine" }],
        ["api", "`api` is built here and published as `8080:3000`", "`api` збирається тут і публікується як `8080:3000`", { path: "services.api.build" }, { path: "services.api.ports.*", re: '^8080:3000(/tcp)?$|"published":"?8080"?' }],
        ["urls", "`DATABASE_URL` uses host `db`, `REDIS_URL` uses host `cache`", "`DATABASE_URL` веде на хост `db`, `REDIS_URL` — на `cache`", { path: "services.api.environment.@env", re: "^DATABASE_URL=postgres(ql)?://.*@db:5432" }, { path: "services.api.environment.@env", re: "^REDIS_URL=redis://cache(:6379)?" }],
        ["depends", "`api` waits until `db` is healthy", "`api` чекає, доки `db` стане здоровою", { path: "services.api.depends_on.db.condition", eq: "service_healthy" }],
        ["restart", "`api` restarts `unless-stopped`", "`api` перезапускається `unless-stopped`", { path: "services.api.restart", eq: "unless-stopped" }],
      ],
    }),
    lecture("registries-tagging", L("Registries and tags", "Реєстри та теги")),
    configPractice({
      slug: "compose-debug",
      title: L("Practice: Repair a broken Compose file", "Практика: полагодити Compose-файл"),
      file: "compose.yaml",
      format: "yaml",
      starter: `services:
  web:
    image: ghcr.io/acme/blog:latest
    environment:
      DB_HOST: localhost
      DB_USER: blog
      DB_PASSWORD: hunter2
    depends_on:
      - db

  db:
    image: mysql:latest
    ports:
      - "3306:3306"
    environment:
      MYSQL_DATABASE: blog
      MYSQL_ROOT_PASSWORD: hunter2

  proxy:
    image: nginx:1.27-alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
`,
      solution: `services:
  web:
    image: ghcr.io/acme/blog:2.1.0
    mem_limit: 512m
    environment:
      DB_HOST: db
      DB_USER: blog
      DB_PASSWORD: \${DB_PASSWORD}
    depends_on:
      - db

  db:
    image: mysql:8.4
    environment:
      MYSQL_DATABASE: blog
      MYSQL_ROOT_PASSWORD: \${DB_PASSWORD}
    volumes:
      - mysql-data:/var/lib/mysql

  proxy:
    image: nginx:1.27-alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro

volumes:
  mysql-data:
`,
      checks: [
        ["host", "`web` finds the database by its service name", "`web` знаходить базу за назвою сервісу", { path: "services.web.environment.@env", eq: "DB_HOST=db" }],
        ["password", "The password is read from `${DB_PASSWORD}` in both services", "Пароль береться з `${DB_PASSWORD}` в обох сервісах", { path: "services.web.environment.@env", re: "^DB_PASSWORD=\\$\\{DB_PASSWORD" }, { path: "services.db.environment.@env", re: "^MYSQL_ROOT_PASSWORD=\\$\\{DB_PASSWORD" }, { not: "hunter2" }],
        ["port", "The database publishes no port; `proxy` still does", "База не публікує портів, а `proxy` публікує", { path: "services.db.ports", exists: false }, { path: "services.proxy.ports.*", re: "^80:80$" }],
        ["volume", "The data is kept in the declared volume `mysql-data`", "Дані лежать в оголошеному томі `mysql-data`", { path: "services.db.volumes.*", re: "^mysql-data:/var/lib/mysql/?$" }, { path: "volumes.@names", eq: "mysql-data" }],
        ["pinned", "Both images are pinned", "Обидва образи зафіксовано", { path: "services.web.image", eq: "ghcr.io/acme/blog:2.1.0" }, { path: "services.db.image", eq: "mysql:8.4" }],
        ["readonly", "The nginx config is mounted read-only", "Конфігурація nginx змонтована лише для читання", { path: "services.proxy.volumes.*", re: "^\\./nginx\\.conf:/etc/nginx/nginx\\.conf:ro$" }],
        ["memory", "`web` may use at most `512m` of memory", "`web` має не більше `512m` пам'яті", { path: "services.web.mem_limit", re: "^512mb?$" }],
      ],
    }),
    quiz("compose-quiz", L("Quiz: Compose and registries", "Тест: Compose і реєстри"), [
      q(
        "service-name",
        L("In Compose, how does the `api` service reach the `db` service?", "Як у Compose сервіс `api` звертається до сервісу `db`?"),
        [
          L("Through `localhost`", "Через `localhost`"),
          L("Through the host's IP address", "Через IP-адресу хоста"),
          L("Only through published ports", "Лише через опубліковані порти"),
          L("By the name `db`", "За іменем `db`"),
        ],
        "d",
        L("By the name `db`: Compose puts them on one network with DNS", "За іменем `db`: Compose об'єднує їх в одну мережу з DNS"),
      ),
      q(
        "depends",
        L("Plain `depends_on: [db]` waits until…", "Звичайний `depends_on: [db]` чекає, доки…"),
        [
          L("the database accepts connections", "база приймає з'єднання"),
          L("the database container has started", "контейнер бази запустився"),
          L("migrations are applied", "застосовано міграції"),
          L("the image is pulled", "завантажено образ"),
        ],
        "b",
      ),
      q(
        "down-v",
        L("What does `docker compose down -v` do that `down` doesn't?", "Що робить `docker compose down -v`, чого не робить `down`?"),
        [
          L("Prints more details", "Виводить більше подробиць"),
          L("Validates the file", "Перевіряє файл"),
          L("Deletes named volumes", "Видаляє іменовані томи"),
          L("Removes the images", "Видаляє образи"),
        ],
        "c",
        L("Deletes named volumes, that is the data", "Видаляє іменовані томи, тобто дані"),
      ),
      q(
        "latest",
        L("Why is the tag `latest` a bad idea in production?", "Чому тег `latest` — погана ідея для продакшну?"),
        [
          L("You can't tell which version runs", "Не зрозуміло, яка версія працює"),
          L("There is no clear version to roll back to", "Немає чіткої версії для відкату"),
          L("Registries don't store it", "Реєстри його не зберігають"),
          L("Different servers may run different code under one name", "Різні сервери можуть виконувати різний код під одним іменем"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "digest",
        L("What makes a digest (`@sha256:…`) different from a tag?", "Чим дайджест (`@sha256:…`) відрізняється від тегу?"),
        [
          L("It can't be moved", "Його не можна перемістити"),
          L("It is encrypted", "Він зашифрований"),
          L("It is shorter", "Він коротший"),
          L("It works only on Docker Hub", "Він працює лише на Docker Hub"),
        ],
        "a",
        L("It identifies exact content and can't be moved", "Він позначає точний вміст, і його не можна перемістити"),
      ),
      q(
        "exec-format",
        L("An image built on a MacBook (Apple Silicon) fails on the server with `exec format error`. Why?", "Образ, зібраний на MacBook (Apple Silicon), падає на сервері з `exec format error`. Чому?"),
        [
          L("The Dockerfile has Windows line endings", "У Dockerfile переведення рядків Windows"),
          L("It is built for arm64, the server is amd64", "Його зібрано для arm64, а сервер — amd64"),
          L("The server has no shell", "На сервері немає оболонки"),
          L("The image is too large", "Образ завеликий"),
        ],
        "b",
      ),
    ]),
  ],
};
