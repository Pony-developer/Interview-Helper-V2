import type { ModuleDef } from "../types";
import { configPractice, L, lecture, q, quiz } from "./shared";

export const observabilityLabModule: ModuleDef = {
  slug: "observability-lab",
  title: L("Observability in practice", "Спостережуваність на практиці"),
  slides: [
    lecture("opentelemetry", L("Tracing with OpenTelemetry", "Трасування з OpenTelemetry")),
    configPractice({
      slug: "otel-collector",
      title: L("Practice: An OpenTelemetry Collector", "Практика: OpenTelemetry Collector"),
      file: "otel-collector.yaml",
      format: "yaml",
      starter: `receivers:
  otlp:

processors:

exporters:

service:
  pipelines:
`,
      solution: `receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

processors:
  memory_limiter:
    check_interval: 1s
    limit_mib: 400
  attributes/clean:
    actions:
      - key: http.request.header.authorization
        action: delete
  batch: {}

exporters:
  otlp/tempo:
    endpoint: tempo:4317
    tls:
      insecure: true
  prometheus:
    endpoint: 0.0.0.0:8889

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, attributes/clean, batch]
      exporters: [otlp/tempo]
    metrics:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [prometheus]
`,
      checks: [
        ["receiver", "OTLP over gRPC (4317) and HTTP (4318)", "OTLP через gRPC (4317) і HTTP (4318)", { path: "receivers.otlp.protocols.grpc.endpoint", eq: "0.0.0.0:4317" }, { path: "receivers.otlp.protocols.http.endpoint", eq: "0.0.0.0:4318" }],
        ["memory", "`memory_limiter` is set up", "`memory_limiter` налаштовано", { path: "processors.memory_limiter.check_interval", eq: "1s" }, { path: "processors.memory_limiter.limit_mib", eq: 400 }],
        ["clean", "`attributes/clean` deletes the authorization header", "`attributes/clean` видаляє заголовок авторизації", { path: "processors.attributes/clean.actions[key=http.request.header.authorization].action", eq: "delete" }],
        ["tempo", "`otlp/tempo` leads to `tempo:4317` without TLS", "`otlp/tempo` веде на `tempo:4317` без TLS", { path: "exporters.otlp/tempo.endpoint", re: "^(http://)?tempo:4317$" }, { path: "exporters.otlp/tempo.tls.insecure", eq: true }],
        ["prometheus", "`prometheus` publishes on `0.0.0.0:8889`", "`prometheus` публікує на `0.0.0.0:8889`", { path: "exporters.prometheus.endpoint", eq: "0.0.0.0:8889" }],
        ["traces", "Traces: `memory_limiter` → `attributes/clean` → `batch` → Tempo", "Трейси: `memory_limiter` → `attributes/clean` → `batch` → Tempo", { path: "service.pipelines.traces.receivers.*", eq: "otlp" }, { path: "service.pipelines.traces.processors", re: "^\\[\"memory_limiter\",\"attributes/clean\",\"batch\"\\]$" }, { path: "service.pipelines.traces.exporters.*", eq: "otlp/tempo" }],
        ["metrics", "Metrics: `memory_limiter` → `batch` → Prometheus", "Метрики: `memory_limiter` → `batch` → Prometheus", { path: "service.pipelines.metrics.receivers.*", eq: "otlp" }, { path: "service.pipelines.metrics.processors", re: "^\\[\"memory_limiter\",(\"[^\"]+\",)*\"batch\"\\]$" }, { path: "service.pipelines.metrics.exporters.*", eq: "prometheus" }, { path: "processors.batch", exists: true }],
      ],
    }),
    lecture("logs-dashboards", L("Logs, dashboards and runbooks", "Логи, дашборди та runbook")),
    configPractice({
      slug: "monitoring-stack",
      title: L("Practice: Prometheus and Grafana in Compose", "Практика: Prometheus і Grafana у Compose"),
      file: "compose.yaml",
      format: "yaml",
      starter: `services:
  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9090:9090"

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3000:3000"
`,
      solution: `services:
  prometheus:
    image: prom/prometheus:v3.5.0
    restart: unless-stopped
    command:
      - --config.file=/etc/prometheus/prometheus.yml
      - --storage.tsdb.retention.time=15d
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - prom-data:/prometheus

  grafana:
    image: grafana/grafana:12.1.0
    restart: unless-stopped
    ports:
      - "127.0.0.1:3000:3000"
    environment:
      GF_SECURITY_ADMIN_PASSWORD: \${GRAFANA_PASSWORD}
    volumes:
      - grafana-data:/var/lib/grafana
    depends_on:
      - prometheus

  node-exporter:
    image: prom/node-exporter:v1.9.1
    restart: unless-stopped

volumes:
  prom-data:
  grafana-data:
`,
      checks: [
        ["images", "All three images are pinned", "Усі три образи зафіксовано", { path: "services.prometheus.image", eq: "prom/prometheus:v3.5.0" }, { path: "services.grafana.image", eq: "grafana/grafana:12.1.0" }, { path: "services.node-exporter.image", eq: "prom/node-exporter:v1.9.1" }],
        ["config", "The Prometheus config is mounted read-only", "Конфігурація Prometheus змонтована лише для читання", { path: "services.prometheus.volumes.*", re: "^\\./prometheus\\.yml:/etc/prometheus/prometheus\\.yml:ro$" }],
        ["retention", "Metrics are kept for 15 days", "Метрики зберігаються 15 днів", { path: "services.prometheus.command", re: "--storage\\.tsdb\\.retention\\.time=15d" }, { path: "services.prometheus.command", re: "--config\\.file=/etc/prometheus/prometheus\\.yml" }],
        ["volumes", "Data is in the declared volumes", "Дані — в оголошених томах", { path: "services.prometheus.volumes.*", re: "^prom-data:/prometheus/?$" }, { path: "services.grafana.volumes.*", re: "^grafana-data:/var/lib/grafana/?$" }, { path: "volumes.@names", eq: "prom-data" }, { path: "volumes.@names", eq: "grafana-data" }],
        ["local", "Grafana is open only on this machine", "Grafana відкрита лише на цій машині", { path: "services.grafana.ports.*", every: "^127\\.0\\.0\\.1:3000:3000$" }],
        ["closed", "Prometheus and node-exporter publish no ports", "Prometheus і node-exporter не публікують портів", { path: "services.prometheus.ports", exists: false }, { path: "services.node-exporter.ports", exists: false }],
        ["password", "The password comes from `${GRAFANA_PASSWORD}`", "Пароль береться з `${GRAFANA_PASSWORD}`", { path: "services.grafana.environment.@env", re: "^GF_SECURITY_ADMIN_PASSWORD=\\$\\{GRAFANA_PASSWORD" }],
        ["start", "Grafana starts after Prometheus; all restart", "Grafana стартує після Prometheus; усі перезапускаються", { path: "services.grafana.depends_on.@names", eq: "prometheus" }, { path: "services.prometheus.restart", eq: "unless-stopped" }, { path: "services.grafana.restart", eq: "unless-stopped" }, { path: "services.node-exporter.restart", eq: "unless-stopped" }],
      ],
    }),
    quiz("observability-lab-quiz", L("Quiz: Observability in practice", "Тест: спостережуваність на практиці"), [
      q(
        "span",
        L("What is a span?", "Що таке span?"),
        [
          L("A log line", "Рядок логу"),
          L("The whole path of a request", "Увесь шлях запиту"),
          L("One step of a trace", "Один крок трейсу"),
          L("A range of time on a graph", "Проміжок часу на графіку"),
        ],
        "c",
        L("One step of a trace, with a start and a duration", "Один крок трейса з початком і тривалістю"),
      ),
      q(
        "broken-trace",
        L("Traces break off at one service: what follows appears as a separate trace. Why?", "Трейси обриваються на одному сервісі: далі йде вже окремий трейс. Чому?"),
        [
          L("It drops the `traceparent` header", "Губить заголовок `traceparent`"),
          L("It's too fast", "Він надто швидкий"),
          L("It writes too many logs", "Він пише забагато логів"),
          L("Prometheus is down", "Не працює Prometheus"),
        ],
        "a",
        L("It doesn't pass on the `traceparent` header", "Він не передає заголовок `traceparent`"),
      ),
      q(
        "sampling",
        L("You want to keep all traces with errors and only a few of the ordinary ones. Which sampling is it?", "Ви хочете зберігати всі трейси з помилками й лише трохи звичайних. Який це семплінг?"),
        [L("Head", "Head"), L("Random", "Випадковий"), L("None", "Жодного"), L("Tail", "Tail")],
        "d",
      ),
      q(
        "collector",
        L("What does the OpenTelemetry Collector give?", "Що дає OpenTelemetry Collector?"),
        [
          L("The vendor can be changed without touching applications", "Можна змінити постачальника, не чіпаючи застосунків"),
          L("Secrets can be removed before storage", "Можна прибрати секрети перед збереженням"),
          L("It replaces the database", "Замінює базу даних"),
          L("Data is batched and retried", "Дані збираються в пакети й надсилаються повторно"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "loki",
        L("Why is Loki cheaper than Elasticsearch?", "Чому Loki дешевший за Elasticsearch?"),
        [
          L("It deletes logs every hour", "Видаляє логи щогодини"),
          L("It indexes only labels", "Індексує лише мітки"),
          L("It stores only errors", "Зберігає лише помилки"),
          L("It works only on Windows", "Працює лише на Windows"),
        ],
        "b",
        L("It indexes only labels, not the whole text", "Індексує лише мітки, а не весь текст"),
      ),
      q(
        "deploy-marks",
        L("What's worth drawing on every dashboard to find causes faster?", "Що варто малювати на кожному дашборді, щоб швидше знаходити причини?"),
        [
          L("The company's logo", "Логотип компанії"),
          L("The number of engineers", "Кількість інженерів"),
          L("Marks of deployments", "Позначки розгортань"),
          L("The weather", "Погоду"),
        ],
        "c",
      ),
      q(
        "log-or-metric",
        L("You write `order created` to the log for each order in order to count orders per minute. What would be better?", "Ви пишете в лог `order created` на кожне замовлення, щоб рахувати замовлення за хвилину. Що було б краще?"),
        [
          L("More detailed logs", "Докладніші логи"),
          L("A counter metric", "Метрика-лічильник"),
          L("A trace", "Трейс"),
          L("An email", "Лист"),
        ],
        "b",
      ),
    ]),
  ],
};

export const releaseModule: ModuleDef = {
  slug: "releases-platforms",
  title: L("Releases and platform engineering", "Релізи та platform engineering"),
  slides: [
    lecture("release-management", L("Versions, changelogs and dependencies", "Версії, changelog і залежності")),
    configPractice({
      slug: "dependabot-config",
      title: L("Practice: Dependabot that doesn't annoy", "Практика: Dependabot, який не дратує"),
      file: ".github/dependabot.yml",
      format: "yaml",
      starter: `version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: daily
`,
      solution: `version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
    open-pull-requests-limit: 5
    labels: [dependencies]
    cooldown:
      default-days: 7
    groups:
      minor-and-patch:
        update-types: [minor, patch]

  - package-ecosystem: docker
    directory: /
    schedule:
      interval: weekly

  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
    groups:
      actions:
        patterns: ["*"]
`,
      checks: [
        ["version", "Format version 2", "Версія формату 2", { path: "version", eq: 2 }],
        ["npm", "npm: weekly, at most 5 pull requests", "npm: щотижня, не більше 5 pull request", { path: "updates[package-ecosystem=npm].schedule.interval", eq: "weekly" }, { path: "updates[package-ecosystem=npm].directory", eq: "/" }, { path: "updates[package-ecosystem=npm].open-pull-requests-limit", eq: 5 }],
        ["group", "Minor and patch updates in one group", "Мінорні й патч-оновлення однією групою", { path: "updates[package-ecosystem=npm].groups.minor-and-patch.update-types.*", eq: "minor" }, { path: "updates[package-ecosystem=npm].groups.minor-and-patch.update-types.*", eq: "patch" }, { path: "updates[package-ecosystem=npm].groups.minor-and-patch.update-types.*", not: "major" }],
        ["cooldown", "A wait of 7 days", "Очікування 7 днів", { path: "updates[package-ecosystem=npm].cooldown.default-days", eq: 7 }],
        ["label", "The label `dependencies`", "Мітка `dependencies`", { path: "updates[package-ecosystem=npm].labels.*", eq: "dependencies" }],
        ["docker", "Docker images: weekly", "Образи Docker: щотижня", { path: "updates[package-ecosystem=docker].schedule.interval", eq: "weekly" }, { path: "updates[package-ecosystem=docker].directory", eq: "/" }],
        ["actions", "GitHub Actions: weekly, one group", "GitHub Actions: щотижня, однією групою", { path: "updates[package-ecosystem=github-actions].schedule.interval", eq: "weekly" }, { path: "updates[package-ecosystem=github-actions].groups.*.patterns.*", eq: "*" }],
      ],
    }),
    configPractice({
      slug: "release-workflow",
      title: L("Practice: Release by a tag", "Практика: реліз за тегом"),
      file: ".github/workflows/release.yml",
      format: "yaml",
      starter: `name: Release

on:
  push:
    branches: [main]

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
`,
      solution: `name: Release

on:
  push:
    tags: ["v*.*.*"]

permissions:
  contents: write
  packages: write

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}
      - uses: docker/metadata-action@v5
        id: meta
        with:
          images: ghcr.io/acme/shop-api
          tags: |
            type=semver,pattern={{version}}
            type=semver,pattern={{major}}.{{minor}}
      - uses: docker/build-push-action@v6
        with:
          push: true
          platforms: linux/amd64,linux/arm64
          tags: \${{ steps.meta.outputs.tags }}
          labels: \${{ steps.meta.outputs.labels }}
      - run: gh release create "$TAG" --generate-notes
        env:
          TAG: \${{ github.ref_name }}
          GH_TOKEN: \${{ secrets.GITHUB_TOKEN }}
`,
      checks: [
        ["trigger", "Only tags like `v2.5.0` start it", "Запускають лише теги на кшталт `v2.5.0`", { path: "on.push.tags.@names", re: "^v" }, { path: "on.push.branches", exists: false }, { path: "on.@names", every: "^push$" }],
        ["permissions", "May create releases and write packages", "Може створювати релізи й писати пакети", { path: "*.contents", eq: "write" }, { has: "packages: ?write" }],
        ["login", "Signs in to `ghcr.io`", "Входить у `ghcr.io`", { path: "jobs.release.steps.uses", re: "^docker/login-action@" }, { path: "jobs.release.steps.with.registry", eq: "ghcr.io" }, { path: "jobs.release.steps.with.password", re: "secrets\\.GITHUB_TOKEN|github\\.token" }],
        ["meta", "`meta` computes the tags `2.5.0` and `2.5`", "`meta` обчислює теги `2.5.0` і `2.5`", { path: "jobs.release.steps[id=meta].uses", re: "^docker/metadata-action@" }, { path: "jobs.release.steps[id=meta].with.images", re: "ghcr\\.io/acme/shop-api" }, { path: "jobs.release.steps[id=meta].with.tags", re: "type=semver,pattern=\\{\\{ *version *\\}\\}" }, { path: "jobs.release.steps[id=meta].with.tags", re: "type=semver,pattern=\\{\\{ *major *\\}\\}\\.\\{\\{ *minor *\\}\\}" }],
        ["build", "Builds for two platforms and pushes these tags", "Збирає для двох платформ і завантажує ці теги", { path: "jobs.release.steps.uses", re: "^docker/build-push-action@" }, { path: "jobs.release.steps.with.push", eq: true }, { path: "jobs.release.steps.with.platforms", re: "(?=.*linux/amd64)(?=.*linux/arm64)" }, { path: "jobs.release.steps.with.tags", re: "steps\\.meta\\.outputs\\.tags" }],
        ["buildx", "`setup-buildx-action` comes before the build", "`setup-buildx-action` іде перед збіркою", { order: ["docker/setup-buildx-action@", "docker/build-push-action@"] }],
        ["notes", "Creates a release with notes", "Створює реліз із переліком змін", { path: "jobs.release.steps.run", re: "gh release create \"?\\$\\{?TAG\\}?\"? .*--generate-notes" }, { path: "jobs.release", re: "\"TAG\":\"\\$\\{\\{ *github\\.ref_name *\\}\\}\"" }, { path: "jobs.release", re: "\"(GH|GITHUB)_TOKEN\":\"\\$\\{\\{" }],
      ],
    }),
    lecture("platform-engineering", L("Platform engineering", "Platform engineering")),
    quiz("releases-quiz", L("Quiz: Releases and platforms", "Тест: релізи та платформи"), [
      q(
        "semver",
        L("A library at version 3.4.2 renames a public function. What will the next version be?", "Бібліотека версії 3.4.2 перейменовує публічну функцію. Яка версія наступна?"),
        [L("3.4.3", "3.4.3"), L("3.5.0", "3.5.0"), L("4.0.0", "4.0.0"), L("3.4.2-1", "3.4.2-1")],
        "c",
      ),
      q(
        "caret",
        L("Which versions does `^2.4.1` allow in npm?", "Які версії дозволяє `^2.4.1` в npm?"),
        [
          L("`2.9.0`", "`2.9.0`"),
          L("`3.0.0`", "`3.0.0`"),
          L("`2.4.7`", "`2.4.7`"),
          L("`2.3.9`", "`2.3.9`"),
        ],
        ["a", "c"],
      ),
      q(
        "conventional",
        L("Which commit message leads to a MINOR release?", "Яке повідомлення коміту веде до MINOR-релізу?"),
        [
          L("`feat: add the wish list`", "`feat: add the wish list`"),
          L("`fix: correct the tax`", "`fix: correct the tax`"),
          L("`docs: update the README`", "`docs: update the README`"),
          L("`feat!: remove the v1 API`", "`feat!: remove the v1 API`"),
        ],
        "a",
      ),
      q(
        "cooldown",
        L("Why wait a few days before installing a fresh version of a package?", "Навіщо чекати кілька днів, перш ніж ставити свіжу версію пакета?"),
        [
          L("The registry is slow", "Реєстр повільний"),
          L("The licence requires it", "Цього вимагає ліцензія"),
          L("It's cheaper", "Так дешевше"),
          L("Bad versions surface early", "Шкідливі версії швидко виявляють"),
        ],
        "d",
        L("Malicious versions are usually discovered in the first hours and days", "Шкідливі версії зазвичай виявляють у перші години й дні"),
      ),
      q(
        "golden-path",
        L("What is a golden path?", "Що таке «золотий шлях» (golden path)?"),
        [
          L("The only permitted way of working", "Єдиний дозволений спосіб роботи"),
          L("A supported, optional way of working", "Підтримуваний, необов'язковий шлях"),
          L("The most expensive hosting plan", "Найдорожчий тариф хостингу"),
          L("A list of the company's best employees", "Перелік найкращих працівників"),
        ],
        "b",
        L("A supported, convenient way to do a usual task, which you may leave", "Підтримуваний зручний спосіб зробити звичну річ, з якого можна зійти"),
      ),
      q(
        "platform-need",
        L("A start-up has five developers. Does it need its own platform team?", "У стартапі п'ять розробників. Чи потрібна йому власна платформна команда?"),
        [
          L("Yes, with Backstage from day one", "Так, із Backstage з першого дня"),
          L("Yes, at least ten people", "Так, щонайменше десять людей"),
          L("No: ready-made services are enough", "Ні: досить готових сервісів"),
          L("No, they need neither CI nor monitoring", "Ні, їм не потрібні ні CI, ні моніторинг"),
        ],
        "c",
      ),
      q(
        "mobile",
        L("Why must a server support old versions of a mobile application?", "Чому сервер має підтримувати старі версії мобільного застосунку?"),
        [
          L("Users update when they want", "Користувачі оновлюються, коли хочуть"),
          L("Stores forbid updates", "Магазини забороняють оновлення"),
          L("Old versions are faster", "Старі версії швидші"),
          L("It's required by HTTP", "Цього вимагає HTTP"),
        ],
        "a",
        L("Users update when they want, and a release can't be rolled back", "Користувачі оновлюються, коли схочуть, а випущене не відкотити"),
      ),
    ]),
  ],
};
