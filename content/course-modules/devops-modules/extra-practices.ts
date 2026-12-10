import { gitPractice } from "../git-modules/shared";
import { configPractice, L } from "./shared";

/** More practices for the modules; each is placed in its module's slide list. */

export const systemdUnit = configPractice({
  slug: "systemd-unit",
  title: L("Practice: A service that survives a reboot", "Практика: сервіс, що переживе перезавантаження"),
  file: "shop-api.service",
  format: "text",
  starter: `[Unit]
Description=Shop API

[Service]
ExecStart=/usr/bin/node src/server.js
`,
  solution: `[Unit]
Description=Shop API
After=network-online.target
Wants=network-online.target

[Service]
User=shop
WorkingDirectory=/srv/shop/current
EnvironmentFile=/etc/shop/api.env
ExecStart=/usr/bin/node src/server.js
Restart=on-failure
RestartSec=5
MemoryMax=512M
NoNewPrivileges=true
ProtectSystem=strict
PrivateTmp=true

[Install]
WantedBy=multi-user.target
`,
  checks: [
    ["network", "Starts after the network", "Стартує після мережі", { has: "^After=.*network-online\\.target" }, { has: "^Wants=.*network-online\\.target" }],
    ["user", "Works as `shop` in `/srv/shop/current`", "Працює від `shop` у `/srv/shop/current`", { has: "^User=shop$" }, { has: "^WorkingDirectory=/srv/shop/current/?$" }],
    ["start", "Starts `node src/server.js`", "Запускає `node src/server.js`", { has: "^ExecStart=/usr/bin/node src/server\\.js$" }],
    ["env", "Reads `/etc/shop/api.env`", "Читає `/etc/shop/api.env`", { has: "^EnvironmentFile=-?/etc/shop/api\\.env$" }],
    ["restart", "Restarts after a crash, with a pause of 5 seconds", "Перезапускається після падіння з паузою 5 секунд", { has: "^Restart=(on-failure|always)$" }, { has: "^RestartSec=5s?$" }],
    ["memory", "At most 512 MB of memory", "Не більше 512 МБ пам'яті", { has: "^MemoryMax=512M$" }],
    ["hardening", "`NoNewPrivileges`, `ProtectSystem=strict`, `PrivateTmp`", "`NoNewPrivileges`, `ProtectSystem=strict`, `PrivateTmp`", { has: "^NoNewPrivileges=(true|yes)$" }, { has: "^ProtectSystem=strict$" }, { has: "^PrivateTmp=(true|yes)$" }],
    ["sections", "All in the right sections, started at boot", "Усе в правильних секціях, стартує із системою", { order: ["^\\[Unit\\]$", "^After=", "^\\[Service\\]$", "^ExecStart=", "^\\[Install\\]$", "^WantedBy=multi-user\\.target$"] }],
  ],
});

export const dockerRunScript = configPractice({
  slug: "docker-run-script",
  title: L("Practice: Two containers by hand", "Практика: два контейнери вручну"),
  file: "start.sh",
  format: "shell",
  starter: `docker run postgres
docker run -p 80:3000 ghcr.io/acme/blog:2.1.0
`,
  solution: `docker network create blog
docker volume create blog-data

docker run -d --name db \\
  --network blog \\
  --restart unless-stopped \\
  -v blog-data:/var/lib/postgresql/data \\
  -e POSTGRES_PASSWORD="$DB_PASSWORD" \\
  postgres:17

docker run -d --name app \\
  --network blog \\
  --restart unless-stopped \\
  -p 80:3000 \\
  -e DB_HOST=db \\
  -m 256m --cpus 0.5 \\
  ghcr.io/acme/blog:2.1.0

docker logs --tail 50 app
`,
  checks: [
    ["create", "The network `blog` and the volume `blog-data` are created first", "Спершу створено мережу `blog` і том `blog-data`", { order: ["^docker network create (--\\S+ )*blog$", "^docker run"] }, { order: ["^docker volume create blog-data$", "^docker run"] }],
    ["db", "`db` runs in the background from `postgres:17`", "`db` працює у фоні з `postgres:17`", { has: "^docker run (?=.*(-d|-\\w*d\\w*|--detach) )(?=.*--name[= ]db ).* postgres:17$" }],
    ["volume", "Its data is in the volume `blog-data`", "Дані — у томі `blog-data`", { has: "^docker run .*blog-data:/var/lib/postgresql/data.* postgres:17$" }],
    ["password", "The password is read from `$DB_PASSWORD`", "Пароль береться з `$DB_PASSWORD`", { has: "POSTGRES_PASSWORD=\"?\\$\\{?DB_PASSWORD" }],
    ["private", "The database's port isn't published", "Порт бази не опубліковано", { not: "^docker run .* (-p|--publish)[ =].* postgres:17$" }],
    ["app", "`app` runs in the background, port 80 → 3000, `DB_HOST=db`", "`app` працює у фоні, порт 80 → 3000, `DB_HOST=db`", { has: "^docker run (?=.*(-d|-\\w*d\\w*|--detach) )(?=.*--name[= ]app )(?=.*(-p|--publish)[ =]80:3000 )(?=.*DB_HOST=db ).*ghcr\\.io/acme/blog:2\\.1\\.0$" }],
    ["network", "Both are in the network `blog`", "Обидва в мережі `blog`", { has: "^docker run .*--net(work)?[= ]blog ", times: 2 }],
    ["restart", "Both restart by themselves", "Обидва перезапускаються самі", { has: "^docker run .*--restart[= ]unless-stopped ", times: 2 }],
    ["limits", "`app` is limited in memory and CPU", "`app` обмежено в пам'яті та CPU", { has: "^docker run (?=.*(-m|--memory)[ =]256m)(?=.*--cpus[ =]\"?0?\\.5).*blog:2\\.1\\.0$" }],
    ["logs", "The last 50 lines of the log are shown", "Показано останні 50 рядків логу", { order: ["blog:2\\.1\\.0$", "^docker logs (--tail|-n)[ =]50 app$|^docker logs app (--tail|-n)[ =]50$"] }],
  ],
});

export const ghaReusable = configPractice({
  slug: "gha-reusable-workflow",
  title: L("Practice: A reusable workflow", "Практика: reusable workflow"),
  file: ".github/workflows/deploy.yml",
  format: "yaml",
  starter: `name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - run: kubectl set image deployment/app app=ghcr.io/acme/shop:latest
`,
  solution: `name: Deploy

on:
  workflow_call:
    inputs:
      environment:
        type: string
        required: true
      image:
        type: string
        required: true
      replicas:
        type: number
        default: 2
    secrets:
      KUBE_CONFIG:
        required: true

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: \${{ inputs.environment }}
    concurrency: deploy-\${{ inputs.environment }}
    steps:
      - name: Sign in
        run: echo "$KUBE_CONFIG" > "$RUNNER_TEMP/kubeconfig" && echo "KUBECONFIG=$RUNNER_TEMP/kubeconfig" >> "$GITHUB_ENV"
        env:
          KUBE_CONFIG: \${{ secrets.KUBE_CONFIG }}
      - name: New image
        run: kubectl set image deployment/app app="$IMAGE"
        env:
          IMAGE: \${{ inputs.image }}
      - name: Scale
        run: kubectl scale deployment/app --replicas="$REPLICAS"
        env:
          REPLICAS: \${{ inputs.replicas }}
`,
  checks: [
    ["call", "Started only by other workflows", "Запускається лише іншими workflow", { path: "on.@names", every: "^workflow_call$" }],
    ["inputs", "`environment` and `image` are required strings", "`environment` та `image` — обов'язкові рядки", { path: "on.workflow_call.inputs.environment.type", eq: "string" }, { path: "on.workflow_call.inputs.environment.required", eq: true }, { path: "on.workflow_call.inputs.image.type", eq: "string" }, { path: "on.workflow_call.inputs.image.required", eq: true }],
    ["default", "`replicas` is a number, 2 by default", "`replicas` — число, типово 2", { path: "on.workflow_call.inputs.replicas.type", eq: "number" }, { path: "on.workflow_call.inputs.replicas.default", eq: 2 }],
    ["secret", "The secret `KUBE_CONFIG` is required", "Секрет `KUBE_CONFIG` обов'язковий", { path: "on.workflow_call.secrets.KUBE_CONFIG.required", eq: true }],
    ["environment", "The environment comes from the input; one deployment at a time", "Середовище береться зі входу; одне розгортання за раз", { path: "jobs.deploy.environment", re: "\\$\\{\\{ *inputs\\.environment *\\}\\}" }, { path: "jobs.deploy.concurrency", re: "\\$\\{\\{ *inputs\\.environment *\\}\\}" }],
    ["image", "The image reaches the command through `$IMAGE`", "Образ потрапляє в команду через `$IMAGE`", { path: "jobs.deploy.steps.run", re: "kubectl set image deployment/app app=\"?\\$\\{?IMAGE\\}?\"?" }, { path: "jobs.deploy", re: "\"IMAGE\":\"\\$\\{\\{ *inputs\\.image *\\}\\}\"" }],
    ["scale", "Scaling uses the input `replicas`", "Масштабування використовує вхід `replicas`", { path: "jobs.deploy.steps.run", re: "kubectl scale deployment/app --replicas[= ]\"?\\$\\{?\\w+" }, { path: "jobs.deploy", re: ":\"\\$\\{\\{ *inputs\\.replicas *\\}\\}\"" }],
    ["no-injection", "No `${{ }}` inside the commands", "У командах немає `${{ }}`", { path: "jobs.deploy.steps.run", not: "\\$\\{\\{" }],
  ],
});

export const terraformTeam = configPractice({
  slug: "terraform-team",
  title: L("Practice: Terraform for a team", "Практика: Terraform для команди"),
  file: "main.tf",
  format: "hcl",
  starter: `variable "environment" {
  type = string
}

resource "aws_security_group" "service" {
  name = "shop"
}
`,
  solution: `terraform {
  backend "s3" {
    bucket       = "acme-tfstate"
    key          = "shop/prod.tfstate"
    region       = "eu-central-1"
    encrypt      = true
    use_lockfile = true
  }
}

variable "environment" {
  type = string

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "environment must be dev or prod."
  }
}

variable "services" {
  type = map(object({ port = number }))
}

resource "aws_security_group" "service" {
  for_each = var.services
  name     = "shop-\${each.key}"
}

module "database" {
  source      = "../../modules/database"
  environment = var.environment
}

output "db_host" {
  value = module.database.endpoint
}

output "db_password" {
  value     = module.database.password
  sensitive = true
}
`,
  checks: [
    ["backend", "Remote state in `acme-tfstate`, encrypted and locked", "Віддалений стан в `acme-tfstate`, із шифруванням і блокуванням", { in: "^backend \"s3\" \\{", has: "bucket ?= ?\"acme-tfstate\"" }, { in: "^backend \"s3\" \\{", has: "key ?= ?\"shop/prod\\.tfstate\"" }, { in: "^backend \"s3\" \\{", has: "encrypt ?= ?true" }, { in: "^backend \"s3\" \\{", has: "use_lockfile ?= ?true" }],
    ["validation", "`environment` is validated with `contains`", "`environment` перевіряється через `contains`", { in: "^variable \"environment\" \\{", has: "condition ?= ?contains\\( ?\\[ ?\"dev\", ?\"prod\" ?\\], ?var\\.environment ?\\)" }, { in: "^variable \"environment\" \\{", has: "error_message ?= ?\"" }],
    ["map", "`services` is a map of objects with a port", "`services` — мапа об'єктів із портом", { has: "^variable \"services\" \\{[\\s\\S]*?type ?= ?map\\( ?object\\( ?\\{\\s*port ?= ?number\\s*\\} ?\\) ?\\)" }],
    ["for-each", "A security group for every service", "Група безпеки для кожного сервісу", { in: "^resource \"aws_security_group\" \"service\" \\{", has: "for_each ?= ?var\\.services" }, { in: "^resource \"aws_security_group\" \"service\" \\{", has: "name ?= ?.*each\\.key" }],
    ["module", "The module `database` receives `environment`", "Модуль `database` отримує `environment`", { in: "^module \"database\" \\{", has: "source ?= ?\"\\.\\./\\.\\./modules/database\"" }, { in: "^module \"database\" \\{", has: "environment ?= ?var\\.environment" }],
    ["outputs", "`db_host` and the sensitive `db_password`", "`db_host` і чутливий `db_password`", { in: "^output \"db_host\" \\{", has: "value ?= ?module\\.database\\.endpoint" }, { in: "^output \"db_password\" \\{", has: "value ?= ?module\\.database\\.password" }, { in: "^output \"db_password\" \\{", has: "sensitive ?= ?true" }],
  ],
});

export const alertmanagerRouting = configPractice({
  slug: "alertmanager-routing",
  title: L("Practice: The right alert to the right person", "Практика: потрібне сповіщення потрібній людині"),
  file: "alertmanager.yml",
  format: "yaml",
  starter: `route:
  receiver: chat

receivers:
  - name: chat
`,
  solution: `route:
  receiver: chat
  group_by: [alertname, service]
  repeat_interval: 4h
  routes:
    - matchers:
        - severity="critical"
      receiver: pager
    - matchers:
        - severity="info"
      receiver: blackhole

receivers:
  - name: chat
    slack_configs:
      - channel: "#alerts"
        api_url_file: /etc/alertmanager/slack-url
  - name: pager
    pagerduty_configs:
      - routing_key_file: /etc/alertmanager/pagerduty-key
  - name: blackhole

inhibit_rules:
  - source_matchers:
      - severity="critical"
    target_matchers:
      - severity="warning"
    equal: [service]
`,
  checks: [
    ["default", "By default to `chat`, grouped, every 4 hours", "Типово в `chat`, згруповано, раз на 4 години", { path: "route.receiver", eq: "chat" }, { path: "route.group_by.*", eq: "alertname" }, { path: "route.group_by.*", eq: "service" }, { path: "route.repeat_interval", eq: "4h" }],
    ["critical", "`critical` goes to `pager`", "`critical` іде в `pager`", { path: "route.routes[receiver=pager].matchers.@names", re: "severity *=~? *[\"']?critical" }],
    ["info", "`info` goes to `blackhole`", "`info` іде в `blackhole`", { path: "route.routes[receiver=blackhole].matchers.@names", re: "severity *=~? *[\"']?info" }, { path: "receivers[name=blackhole]" }, { path: "receivers[name=blackhole].slack_configs", exists: false }],
    ["chat", "`chat` writes to `#alerts`, the address is in a file", "`chat` пише в `#alerts`, адреса у файлі", { path: "receivers[name=chat].slack_configs.channel", eq: "#alerts" }, { path: "receivers[name=chat].slack_configs.api_url_file", eq: "/etc/alertmanager/slack-url" }],
    ["pager", "`pager` uses PagerDuty, the key is in a file", "`pager` використовує PagerDuty, ключ у файлі", { path: "receivers[name=pager].pagerduty_configs.routing_key_file", re: "^/" }],
    ["no-secrets", "No secrets in the file", "У файлі немає секретів", { not: "^(- )?(api_url|routing_key|service_key): ?\\S" }],
    ["inhibit", "`critical` silences `warning` of the same service", "`critical` приглушує `warning` того самого сервісу", { path: "inhibit_rules.source_matchers.@names", re: "severity *= *[\"']?critical" }, { path: "inhibit_rules.target_matchers.@names", re: "severity *=~? *[\"']?warning" }, { path: "inhibit_rules.equal.*", eq: "service" }],
  ],
});

const SHA_A = "8f4b7f84864484a7bf31766abe9204da3cbe65b3";
const SHA_B = "6c175e9c4083a92bbca2f9724c8a5e33bc2d97a5";

export const securityScan = configPractice({
  slug: "security-scan-pipeline",
  title: L("Practice: Security gates", "Практика: ворота безпеки"),
  file: ".github/workflows/security.yml",
  format: "yaml",
  starter: `name: Security

on:
  pull_request:

jobs:
  secrets:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: gitleaks/gitleaks-action@v2
`,
  solution: `name: Security

on:
  pull_request:
  schedule:
    - cron: "0 4 * * *"

permissions:
  contents: read

jobs:
  secrets:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
        with:
          fetch-depth: 0
      - uses: gitleaks/gitleaks-action@${SHA_A}

  dependencies:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: aquasecurity/trivy-action@${SHA_B}
        with:
          scan-type: fs
          severity: HIGH,CRITICAL
          ignore-unfixed: true
          exit-code: "1"

  image:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - run: docker build -t shop-api:\${{ github.sha }} .
      - uses: aquasecurity/trivy-action@${SHA_B}
        with:
          image-ref: shop-api:\${{ github.sha }}
          severity: HIGH,CRITICAL
          ignore-unfixed: true
          exit-code: "1"
`,
  checks: [
    ["triggers", "On pull requests and once a day", "На pull request і раз на день", { path: "on.@names", eq: "pull_request" }, { path: "on.schedule.cron", re: "^\\d+ \\d+ \\* \\* \\*$" }],
    ["permissions", "The token only reads the code", "Токен лише читає код", { path: "permissions.contents", eq: "read" }],
    ["secrets", "`secrets` searches the whole history", "`secrets` шукає в усій історії", { path: "jobs.secrets.steps.with.fetch-depth", eq: 0 }, { path: "jobs.secrets.steps.uses", re: "^gitleaks/gitleaks-action@" }],
    ["fs", "`dependencies` scans the files", "`dependencies` сканує файли", { path: "jobs.dependencies.steps.uses", re: "^aquasecurity/trivy-action@" }, { path: "jobs.dependencies.steps.with.scan-type", eq: "fs" }],
    ["image", "`image` builds and scans the same image", "`image` збирає й сканує той самий образ", { path: "jobs.image.steps.run", re: "docker build .*shop-api:\\$\\{\\{ *github\\.sha *\\}\\}" }, { path: "jobs.image.steps.with.image-ref", re: "^shop-api:\\$\\{\\{ *github\\.sha *\\}\\}$" }],
    ["gate", "Both scans fail only on `HIGH,CRITICAL` that can be fixed", "Обидва сканування падають лише на `HIGH,CRITICAL`, які можна виправити", { path: "jobs.dependencies.steps.with.exit-code", eq: 1 }, { path: "jobs.image.steps.with.exit-code", eq: 1 }, { path: "jobs.dependencies.steps.with.severity", re: "^(HIGH, ?CRITICAL|CRITICAL, ?HIGH)$" }, { path: "jobs.image.steps.with.severity", re: "^(HIGH, ?CRITICAL|CRITICAL, ?HIGH)$" }, { path: "jobs.dependencies.steps.with.ignore-unfixed", eq: true }, { path: "jobs.image.steps.with.ignore-unfixed", eq: true }],
    ["pinned", "Third-party actions are pinned to a full SHA", "Сторонні actions зафіксовано на повному SHA", { not: "uses: ?(gitleaks|aquasecurity)/[\\w-]+@(?![0-9a-f]{40}\\b)" }],
  ],
});

export const backupScript = configPractice({
  slug: "backup-script",
  title: L("Practice: Backups you can trust", "Практика: копії, яким можна довіряти"),
  file: "backup.sh",
  format: "shell",
  starter: `#!/usr/bin/env bash

pg_dump $DATABASE_URL > backup.sql
aws s3 cp backup.sql s3://$BACKUP_BUCKET/backup.sql
echo "Backup is ready"
`,
  solution: `#!/usr/bin/env bash
set -euo pipefail

: "\${DATABASE_URL:?set DATABASE_URL}"
: "\${BACKUP_BUCKET:?set BACKUP_BUCKET}"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

NAME="shop-$(date +%Y%m%d-%H%M%S).dump"
FILE="$TMP/$NAME"

pg_dump --format=custom --file="$FILE" "$DATABASE_URL"

if [[ ! -s "$FILE" ]]; then
  echo "The backup is empty" >&2
  exit 1
fi
pg_restore --list "$FILE" > /dev/null

aws s3 cp "$FILE" "s3://$BACKUP_BUCKET/$NAME"

curl -fsS "https://monitor.example.com/ping/db-backup"
`,
  checks: [
    ["strict", "Strict mode", "Суворий режим", { has: "^set -(euo pipefail|eu -o pipefail)" }],
    ["required", "Both variables are required", "Обидві змінні обов'язкові", { has: "\\$\\{DATABASE_URL:\\?" }, { has: "\\$\\{BACKUP_BUCKET:\\?" }],
    ["temp", "A temporary folder, cleaned by a `trap`", "Тимчасова тека, яку прибирає `trap`", { has: "mktemp -d" }, { has: "^trap .*rm -rf.* EXIT" }],
    ["date", "The file name contains the date", "Ім'я файлу містить дату", { has: "\\$\\(date (-u )?[\"']?\\+[^)]*%" }],
    ["dump", "`pg_dump` in the custom format", "`pg_dump` у форматі custom", { has: "^(if (! )?)?pg_dump (?=.*(-Fc|--format[= ]c(ustom)?\\b|-F ?c\\b))" }],
    ["verify", "The copy is checked: not empty, readable", "Копію перевірено: не порожня, читається", { has: "(\\[|test )[^\\n]*-s " }, { order: ["^(if (! )?)?pg_dump ", "pg_restore (--list|-l) ", "aws s3 cp"] }],
    ["upload", "It's uploaded to the bucket", "Її завантажено в бакет", { has: "aws s3 cp \"[^\"]+\" \"s3://\\$\\{?BACKUP_BUCKET\\}?/[^\"]+\"" }],
    ["signal", "Success is reported last", "Наприкінці повідомлено про успіх", { order: ["aws s3 cp", "curl .*-[a-zA-Z]*f.*https://monitor\\.example\\.com/ping/db-backup"] }],
  ],
});

const STS = "spec.template.spec";

export const k8sStatefulset = configPractice({
  slug: "k8s-statefulset",
  title: L("Practice: Redis with a disk", "Практика: Redis із диском"),
  file: "redis.yaml",
  format: "yaml",
  starter: `apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: redis
spec:
`,
  solution: `apiVersion: v1
kind: Service
metadata:
  name: redis
spec:
  clusterIP: None
  selector:
    app: redis
  ports:
    - port: 6379
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: redis
spec:
  serviceName: redis
  replicas: 1
  selector:
    matchLabels:
      app: redis
  template:
    metadata:
      labels:
        app: redis
    spec:
      containers:
        - name: redis
          image: redis:7-alpine
          args: ["--appendonly", "yes"]
          ports:
            - containerPort: 6379
          env:
            - name: REDIS_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: redis-auth
                  key: password
          resources:
            limits:
              memory: 256Mi
          volumeMounts:
            - name: data
              mountPath: /data
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: [ReadWriteOnce]
        resources:
          requests:
            storage: 5Gi
`,
  checks: [
    ["service", "A headless Service `redis`, port 6379", "Headless Service `redis`, порт 6379", { doc: "Service/redis", path: "spec.clusterIP", eq: "None" }, { doc: "Service/redis", path: "spec.selector.app", eq: "redis" }, { doc: "Service/redis", path: "spec.ports.port", eq: 6379 }],
    ["set", "StatefulSet `redis` with `serviceName` and matching labels", "StatefulSet `redis` із `serviceName` і відповідними мітками", { doc: "StatefulSet/redis", path: "apiVersion", eq: "apps/v1" }, { doc: "StatefulSet/redis", path: "spec.serviceName", eq: "redis" }, { doc: "StatefulSet/redis", path: "spec.replicas", eq: 1 }, { doc: "StatefulSet/redis", path: "spec.selector.matchLabels.app", eq: "redis" }, { doc: "StatefulSet/redis", path: "spec.template.metadata.labels.app", eq: "redis" }],
    ["container", "`redis:7-alpine`, port 6379", "`redis:7-alpine`, порт 6379", { doc: "StatefulSet/redis", path: `${STS}.containers[name=redis].image`, eq: "redis:7-alpine" }, { doc: "StatefulSet/redis", path: `${STS}.containers[name=redis].ports.containerPort`, eq: 6379 }],
    ["appendonly", "Data is written to disk: `--appendonly yes`", "Дані пишуться на диск: `--appendonly yes`", { doc: "StatefulSet/redis", path: `${STS}.containers[name=redis]`, re: "--appendonly(\",\"| )yes" }],
    ["secret", "The password from the Secret `redis-auth`", "Пароль із Secret `redis-auth`", { doc: "StatefulSet/redis", path: `${STS}.containers[name=redis].env[name=REDIS_PASSWORD].valueFrom.secretKeyRef.name`, eq: "redis-auth" }, { doc: "StatefulSet/redis", path: `${STS}.containers[name=redis].env[name=REDIS_PASSWORD].valueFrom.secretKeyRef.key`, eq: "password" }],
    ["claim", "The claim `data`: ReadWriteOnce, 5Gi", "Запит `data`: ReadWriteOnce, 5Gi", { doc: "StatefulSet/redis", path: "spec.volumeClaimTemplates.metadata.name", eq: "data" }, { doc: "StatefulSet/redis", path: "spec.volumeClaimTemplates.spec.accessModes.*", eq: "ReadWriteOnce" }, { doc: "StatefulSet/redis", path: "spec.volumeClaimTemplates.spec.resources.requests.storage", eq: "5Gi" }],
    ["mount", "It's mounted at `/data`", "Його під'єднано до `/data`", { doc: "StatefulSet/redis", path: `${STS}.containers[name=redis].volumeMounts[name=data].mountPath`, eq: "/data" }],
    ["memory", "The memory limit is `256Mi`", "Ліміт пам'яті — `256Mi`", { doc: "StatefulSet/redis", path: `${STS}.containers[name=redis].resources.limits.memory`, eq: "256Mi" }],
  ],
});

export const hotfixRelease = gitPractice({
  slug: "hotfix-release",
  title: L("Practice: A hotfix release", "Практика: реліз hotfix"),
  setup: `git init
echo "19" > tax.txt
git add . && git commit -m "Release 1.4.0"
git tag -a v1.4.0 -m "Release 1.4.0"
echo "half-finished" > wishlist.txt
git add . && git commit -m "Start the wish list"
`,
  solution: `git switch -c hotfix/1.4.1 v1.4.0
echo "20" > tax.txt
git add tax.txt
git commit -m "Fix the tax rate"
git tag -a v1.4.1 -m "Release 1.4.1"
git switch main
git cherry-pick hotfix/1.4.1
`,
  expectedOutput: "HEAD: main\nbranches:\n  hotfix/1.4.1 -> #2\n  main -> #4\ntags:\n  v1.4.0 -> #1 (annotated: \"Release 1.4.0\")\n  v1.4.1 -> #2 (annotated: \"Release 1.4.1\")\ncommits:\n  #4 \"Fix the tax rate\"  <- #3  [~tax.txt]\n  #3 \"Start the wish list\"  <- #1  [+wishlist.txt]\n  #2 \"Fix the tax rate\"  <- #1  [~tax.txt]\n  #1 \"Release 1.4.0\"  [+tax.txt]\nworking tree: clean\nfiles at HEAD:\n  tax.txt = \"20\\n\"\n  wishlist.txt = \"half-finished\\n\"",
});
