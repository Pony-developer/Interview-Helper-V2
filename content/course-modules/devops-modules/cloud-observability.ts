import type { ModuleDef } from "../types";
import { alertmanagerRouting } from "./extra-practices";
import { configPractice, L, lecture, q, quiz, sqlPractice } from "./shared";

export const cloudModule: ModuleDef = {
  slug: "cloud",
  title: L("Cloud, networks and load balancing", "Хмара, мережі та балансування"),
  slides: [
    lecture("cloud-fundamentals", L("Cloud fundamentals", "Основи хмари")),
    lecture("cloud-network-iam", L("Cloud networks, access and cost", "Мережі, доступ і вартість у хмарі")),
    lecture("nginx-load-balancing", L("nginx and load balancing", "nginx і балансування навантаження")),
    configPractice({
      slug: "nginx-proxy",
      title: L("Practice: nginx as a reverse proxy", "Практика: nginx як зворотний проксі"),
      file: "nginx.conf",
      format: "nginx",
      starter: `server {
    listen 80;
    server_name shop.example.com;

    location /api/ {
        proxy_pass http://10.0.2.11:3000;
    }
}
`,
      solution: `gzip on;

upstream shop_api {
    least_conn;
    server 10.0.2.11:3000;
    server 10.0.2.12:3000;
}

server {
    listen 80;
    server_name shop.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name shop.example.com;

    ssl_certificate     /etc/ssl/shop.crt;
    ssl_certificate_key /etc/ssl/shop.key;

    add_header Strict-Transport-Security "max-age=31536000" always;

    location /api/ {
        proxy_pass http://shop_api;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
`,
      checks: [
        ["upstream", "`upstream shop_api` with both servers and `least_conn`", "`upstream shop_api` з обома серверами та `least_conn`", { in: "^upstream shop_api ?\\{", has: "^least_conn;" }, { in: "^upstream shop_api ?\\{", has: "^server 10\\.0\\.2\\.11:3000\\b" }, { in: "^upstream shop_api ?\\{", has: "^server 10\\.0\\.2\\.12:3000\\b" }],
        ["redirect", "Port 80 redirects to HTTPS with 301, keeping the path", "Порт 80 перенаправляє на HTTPS із 301, зберігаючи шлях", { has: "^listen (\\[::\\]:)?80;" }, { has: "return 301 https://(\\$host|\\$server_name|shop\\.example\\.com)\\$request_uri;" }],
        ["tls", "Port 443 with `ssl`, the certificate and the key", "Порт 443 із `ssl`, сертифікат і ключ", { has: "^listen (\\[::\\]:)?443 ssl" }, { has: "^ssl_certificate /etc/ssl/shop\\.crt;" }, { has: "^ssl_certificate_key /etc/ssl/shop\\.key;" }],
        ["proxy", "`/api/` goes to `shop_api`", "`/api/` веде до `shop_api`", { in: "^location (\\^~ )?/api/? ?\\{", has: "^proxy_pass http://shop_api\\b" }],
        ["headers", "`Host`, `X-Forwarded-For` and `X-Forwarded-Proto` are passed on", "Передаються `Host`, `X-Forwarded-For` і `X-Forwarded-Proto`", { has: "^proxy_set_header Host \\$(http_)?host;" }, { has: "^proxy_set_header X-Forwarded-For \\$proxy_add_x_forwarded_for;" }, { has: "^proxy_set_header X-Forwarded-Proto \\$scheme;" }],
        ["hsts", "The HSTS header", "Заголовок HSTS", { has: "^add_header Strict-Transport-Security .*max-age=\\d+" }],
        ["gzip", "Compression is on", "Стиснення ввімкнено", { has: "^gzip on;" }],
      ],
    }),
    quiz("cloud-quiz", L("Quiz: Cloud and load balancing", "Тест: хмара та балансування"), [
      q(
        "shared",
        L("A company left a storage bucket open to the whole internet. Who is responsible?", "Компанія залишила бакет відкритим для всього інтернету. Хто відповідає?"),
        [
          L("The cloud provider", "Хмарний провайдер"),
          L("The company", "Компанія"),
          L("Nobody", "Ніхто"),
          L("The browser's vendor", "Виробник браузера"),
        ],
        "b",
        L("The company: configuring access is the customer's part", "Компанія: налаштування доступу — частина клієнта"),
      ),
      q(
        "az",
        L("Why run copies of a service in different availability zones?", "Навіщо запускати копії сервісу в різних зонах доступності?"),
        [
          L("It's cheaper", "Це дешевше"),
          L("It's required by law", "Цього вимагає закон"),
          L("For users on other continents", "Для користувачів з інших континентів"),
          L("To survive a data centre failure", "Щоб пережити збій дата-центру"),
        ],
        "d",
        L("The failure of one data centre won't stop the service", "Відмова одного дата-центру не зупинить сервіс"),
      ),
      q(
        "subnet",
        L("Where should a production database be placed?", "Де має бути продакшн-база?"),
        [
          L("In a private subnet", "У приватній підмережі"),
          L("In a public subnet with a strong password", "У публічній підмережі з надійним паролем"),
          L("On the same machine as the balancer", "На одній машині з балансувальником"),
          L("In a public subnet on a non-standard port", "У публічній підмережі на нестандартному порту"),
        ],
        "a",
        L("In a private subnet, accepting connections only from the application", "У приватній підмережі, приймаючи з'єднання лише від застосунку"),
      ),
      q(
        "roles",
        L("An application on a VM must read files from S3. What is the best way to give it access?", "Застосунок на VM має читати файли з S3. Як найкраще дати доступ?"),
        [
          L("Put an access key into the code", "Покласти ключ доступу в код"),
          L("Put an access key into the image", "Покласти ключ доступу в образ"),
          L("Attach a role to the VM", "Прикріпити роль до VM"),
          L("Make the bucket public", "Зробити бакет публічним"),
        ],
        "c",
        L("Attach a role with the minimum rights to the VM", "Приєднати до VM роль із мінімальними правами"),
      ),
      q(
        "l4-l7",
        L("What can an L7 balancer do that an L4 one can't?", "Що вміє балансувальник L7, чого не вміє L4?"),
        [
          L("Route by URL path", "Розподіляти за шляхом URL"),
          L("Route by HTTP headers", "Розподіляти за HTTP-заголовками"),
          L("Pass TCP connections on", "Передавати TCP-з'єднання"),
          L("Work with several servers", "Працювати з кількома серверами"),
        ],
        ["a", "b"],
      ),
      q(
        "spot",
        L("Which workload suits cheap spot machines?", "Для якого навантаження підходять дешеві spot-машини?"),
        [
          L("The only copy of the database", "Єдина копія бази"),
          L("CI builds and batch jobs that can be restarted", "CI-збірки та пакетні задачі, які можна перезапустити"),
          L("A payment service with one replica", "Сервіс платежів з однією реплікою"),
          L("The load balancer", "Балансувальник"),
        ],
        "b",
      ),
      q(
        "forwarded",
        L("Behind nginx the application sees the same IP address for all users. What is missing?", "За nginx застосунок бачить однакову IP-адресу для всіх користувачів. Чого бракує?"),
        [
          L("The directive `gzip`", "Директиви `gzip`"),
          L("A second server in `upstream`", "Другого сервера в `upstream`"),
          L("The header `X-Forwarded-For`", "Заголовка `X-Forwarded-For`"),
          L("A certificate", "Сертифіката"),
        ],
        "c",
      ),
    ]),
  ],
};

export const observabilityModule: ModuleDef = {
  slug: "observability",
  title: L("Monitoring and observability", "Моніторинг і спостережуваність"),
  slides: [
    lecture("observability", L("Metrics, logs and traces", "Метрики, логи та трейси")),
    lecture("prometheus-grafana", L("Prometheus and Grafana", "Prometheus і Grafana")),
    configPractice({
      slug: "prometheus-alerts",
      title: L("Practice: Useful alerts", "Практика: корисні сповіщення"),
      file: "alerts.yml",
      format: "yaml",
      starter: `groups:
  - name: shop
    rules:
      - alert: HighErrorRate
        expr:
`,
      solution: `groups:
  - name: shop
    rules:
      - alert: HighErrorRate
        expr: |
          sum(rate(http_requests_total{status=~"5.."}[5m]))
            / sum(rate(http_requests_total[5m])) > 0.05
        for: 10m
        labels:
          severity: critical
        annotations:
          summary: More than 5% of requests fail
          runbook_url: https://wiki.example.com/high-error-rate

      - alert: SlowRequests
        expr: |
          histogram_quantile(0.95,
            sum by (le) (rate(http_request_duration_seconds_bucket[5m]))) > 1
        for: 15m
        labels:
          severity: warning
        annotations:
          summary: The 95th percentile is over 1 second
          runbook_url: https://wiki.example.com/slow-requests
`,
      checks: [
        ["group", "Both rules are in the group `shop`", "Обидва правила в групі `shop`", { path: "groups[name=shop].rules[alert=HighErrorRate]" }, { path: "groups[name=shop].rules[alert=SlowRequests]" }],
        ["errors", "`HighErrorRate`: errors divided by all requests, more than 0.05", "`HighErrorRate`: помилки поділено на всі запити, понад 0.05", { path: "groups.rules[alert=HighErrorRate].expr", re: "rate\\( *http_requests_total\\{[^}]*status=~ ?[\"']5(\\.\\.|\\.\\+|\\.\\*|xx)[\"'][^}]*\\}\\[5m\\][\\s\\S]*/[\\s\\S]*rate\\( *http_requests_total(\\{\\})?\\[5m\\][\\s\\S]*> *(0?\\.05|5)\\b" }],
        ["slow", "`SlowRequests`: the 0.95 quantile of the histogram, more than 1", "`SlowRequests`: квантиль 0.95 гістограми, понад 1", { path: "groups.rules[alert=SlowRequests].expr", re: "histogram_quantile\\( *0?\\.95,[\\s\\S]*rate\\( *http_request_duration_seconds_bucket[\\s\\S]*> *1(\\.0)?\\s*$" }],
        ["for", "They must last 10 and 15 minutes", "Мають тривати 10 і 15 хвилин", { path: "groups.rules[alert=HighErrorRate].for", eq: "10m" }, { path: "groups.rules[alert=SlowRequests].for", eq: "15m" }],
        ["severity", "Severity `critical` and `warning`", "Severity `critical` і `warning`", { path: "groups.rules[alert=HighErrorRate].labels.severity", eq: "critical" }, { path: "groups.rules[alert=SlowRequests].labels.severity", eq: "warning" }],
        ["annotations", "Each has a `summary` and a `runbook_url`", "Кожне має `summary` і `runbook_url`", { path: "groups.rules[alert=HighErrorRate].annotations.summary", re: "\\S" }, { path: "groups.rules[alert=SlowRequests].annotations.summary", re: "\\S" }, { path: "groups.rules[alert=HighErrorRate].annotations.runbook_url", re: "^https://" }, { path: "groups.rules[alert=SlowRequests].annotations.runbook_url", re: "^https://" }],
      ],
    }),
    alertmanagerRouting,
    lecture("slo-alerting", L("SLOs, error budgets and alerts", "SLO, бюджет помилок і сповіщення")),
    sqlPractice({
      slug: "error-budget-sql",
      title: L("Practice: Is there any error budget left?", "Практика: чи лишився бюджет помилок?"),
      setup: `CREATE TABLE slo (
  service text PRIMARY KEY,
  target numeric NOT NULL
);
CREATE TABLE requests_daily (
  service text NOT NULL REFERENCES slo,
  day date NOT NULL,
  requests int NOT NULL,
  errors int NOT NULL,
  PRIMARY KEY (service, day)
);
INSERT INTO slo VALUES ('catalog', 99.50), ('payments', 99.90), ('search', 99.00);
INSERT INTO requests_daily VALUES
  ('payments', '2026-03-01', 200000, 90),
  ('payments', '2026-03-02', 180000, 410),
  ('payments', '2026-03-03', 220000, 160),
  ('catalog',  '2026-03-01', 500000, 800),
  ('catalog',  '2026-03-02', 520000, 700),
  ('catalog',  '2026-03-03', 480000, 1500),
  ('search',   '2026-03-01', 90000, 120),
  ('search',   '2026-03-02', 110000, 80);
`,
      starter: `SELECT service, sum(requests) AS requests, sum(errors) AS errors
FROM requests_daily
GROUP BY service
ORDER BY service;
`,
      solution: `WITH totals AS (
  SELECT r.service,
         sum(r.requests) AS requests,
         sum(r.errors) AS errors,
         sum(r.requests) * (100 - s.target) / 100 AS budget
  FROM requests_daily r
  JOIN slo s ON s.service = r.service
  GROUP BY r.service, s.target
)
SELECT service,
       round(100.0 * (requests - errors) / requests, 3) AS availability,
       round(budget) AS budget,
       round(100.0 * (budget - errors) / budget) AS budget_left_pct,
       CASE WHEN errors < budget THEN 'yes' ELSE 'no' END AS can_release
FROM totals
ORDER BY service;
`,
      expectedOutput: " service  | availability | budget | budget_left_pct | can_release\n----------+--------------+--------+-----------------+-------------\n catalog  |       99.800 |   7500 |              60 | yes\n payments |       99.890 |    600 |             -10 | no\n search   |       99.900 |   2000 |              90 | yes\n(3 rows)\n",
    }),
    quiz("observability-quiz", L("Quiz: Monitoring and observability", "Тест: моніторинг і спостережуваність"), [
      q(
        "pillars",
        L("A request passes eight services and takes 4 seconds. What shows best which one is slow?", "Запит проходить вісім сервісів і триває 4 секунди. Що найкраще покаже, який із них гальмує?"),
        [
          L("The average CPU load", "Середнє навантаження CPU"),
          L("A trace", "Трейс"),
          L("The error log of the first service", "Лог помилок першого сервісу"),
          L("The size of the images", "Розмір образів"),
        ],
        "b",
      ),
      q(
        "p99",
        L("What does p99 = 2 s mean?", "Що означає p99 = 2 с?"),
        [
          L("99 % of requests fit in 2 seconds", "99 % запитів укладаються у 2 секунди"),
          L("The average is 2 seconds", "Середнє — 2 секунди"),
          L("99 requests took 2 seconds", "99 запитів тривали 2 секунди"),
          L("1 % of requests fail", "1 % запитів невдалі"),
        ],
        "a",
        L("99 % of requests take 2 seconds or less", "99 % запитів тривають 2 секунди або менше"),
      ),
      q(
        "counter",
        L("Which function turns a Prometheus counter into requests per second?", "Яка функція перетворює лічильник Prometheus на запити за секунду?"),
        [L("`sum()`", "`sum()`"), L("`avg()`", "`avg()`"), L("`histogram_quantile()`", "`histogram_quantile()`"), L("`rate()`", "`rate()`")],
        "d",
      ),
      q(
        "cardinality",
        L("Which label is dangerous for Prometheus?", "Яка мітка небезпечна для Prometheus?"),
        [
          L("`method`", "`method`"),
          L("`status`", "`status`"),
          L("`user_id`", "`user_id`"),
          L("`service`", "`service`"),
        ],
        "c",
      ),
      q(
        "slo-sla",
        L("How are an SLO and an SLA related?", "Як пов'язані SLO та SLA?"),
        [
          L("They are synonyms", "Це синоніми"),
          L("The SLO is internal and stricter", "SLO внутрішній і суворіший"),
          L("The SLA is measured by Prometheus, the SLO isn't", "SLA вимірює Prometheus, а SLO — ні"),
          L("The SLA is always stricter", "SLA завжди суворіший"),
        ],
        "b",
        L("The SLO is an internal goal, stricter than the promise to the client (SLA)", "SLO — внутрішня ціль, суворіша за обіцянку клієнту (SLA)"),
      ),
      q(
        "budget",
        L("The SLO is 99.9 %, and 2 million requests come per month. What is the error budget?", "SLO — 99,9 %, на місяць надходить 2 мільйони запитів. Який бюджет помилок?"),
        [L("200", "200"), L("20,000", "20 000"), L("2,000", "2 000"), L("1,999", "1 999")],
        "c",
      ),
      q(
        "alert",
        L("Which alerts are worth waking an engineer for?", "Заради яких сповіщень варто будити інженера?"),
        [
          L("10 % of payments fail", "10 % платежів невдалі"),
          L("CPU reached 75 %", "CPU сягнув 75 %"),
          L("The database disk will be full in two hours", "Диск бази заповниться за дві години"),
          L("One pod out of ten restarted", "Один под із десяти перезапустився"),
        ],
        ["a", "c"],
      ),
      q(
        "logs",
        L("Where should an application in a container write its logs?", "Куди застосунок у контейнері має писати логи?"),
        [
          L("To stdout", "У stdout"),
          L("To a file inside the container", "У файл усередині контейнера"),
          L("To the database", "У базу даних"),
          L("By email", "На пошту"),
        ],
        "a",
      ),
    ]),
  ],
};
