import type { ModuleDef } from "../types";
import { configPractice, L, lecture, q, quiz, sqlPractice } from "./shared";

const POD = "spec.template.spec";

export const k8sAdvancedModule: ModuleDef = {
  slug: "kubernetes-advanced",
  title: L("Kubernetes: networking and operations", "Kubernetes: мережа та експлуатація"),
  slides: [
    lecture("k8s-networking-deep", L("How traffic reaches a pod", "Як трафік потрапляє до пода")),
    configPractice({
      slug: "k8s-fix-broken",
      title: L("Practice: Find six mistakes", "Практика: знайти шість помилок"),
      file: "catalog.yaml",
      format: "yaml",
      starter: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: catalog
spec:
  replicas: 2
  selector:
    matchLabels:
      app: catalog
  template:
    metadata:
      labels:
        app: catalog
    spec:
      containers:
        - name: app
          image: ghcr.io/acme/catolog:3.2.0
          ports:
            - containerPort: 8080
          env:
            - name: DB_HOST
              value: localhost
          readinessProbe:
            httpGet:
              path: /ready
              port: 3000
          resources:
            limits:
              memory: 64m
---
apiVersion: v1
kind: Service
metadata:
  name: catalog
spec:
  selector:
    app: catalogue
  ports:
    - port: 80
      targetPort: 80
`,
      solution: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: catalog
spec:
  replicas: 2
  selector:
    matchLabels:
      app: catalog
  template:
    metadata:
      labels:
        app: catalog
    spec:
      containers:
        - name: app
          image: ghcr.io/acme/catalog:3.2.0
          ports:
            - containerPort: 8080
          env:
            - name: DB_HOST
              value: catalog-db
          readinessProbe:
            httpGet:
              path: /ready
              port: 8080
          resources:
            limits:
              memory: 256Mi
---
apiVersion: v1
kind: Service
metadata:
  name: catalog
spec:
  selector:
    app: catalog
  ports:
    - port: 80
      targetPort: 8080
`,
      checks: [
        ["image", "The image name is right", "Ім'я образу правильне", { doc: "Deployment/catalog", path: `${POD}.containers[name=app].image`, eq: "ghcr.io/acme/catalog:3.2.0" }],
        ["probe", "The probe asks port `8080`", "Проба питає порт `8080`", { doc: "Deployment/catalog", path: `${POD}.containers[name=app].readinessProbe.httpGet.port`, eq: 8080 }, { doc: "Deployment/catalog", path: `${POD}.containers[name=app].readinessProbe.httpGet.path`, eq: "/ready" }],
        ["memory", "The memory limit is `256Mi`", "Ліміт пам'яті — `256Mi`", { doc: "Deployment/catalog", path: `${POD}.containers[name=app].resources.limits.memory`, eq: "256Mi" }],
        ["selector", "The Service finds the pods", "Service знаходить поди", { doc: "Service/catalog", path: "spec.selector.app", eq: "catalog" }, { doc: "Deployment/catalog", path: "spec.template.metadata.labels.app", eq: "catalog" }, { doc: "Deployment/catalog", path: "spec.selector.matchLabels.app", eq: "catalog" }],
        ["target-port", "The Service leads to port `8080`", "Service веде на порт `8080`", { doc: "Service/catalog", path: "spec.ports.targetPort", eq: 8080 }, { doc: "Service/catalog", path: "spec.ports.port", eq: 80 }],
        ["db", "`DB_HOST` is `catalog-db`", "`DB_HOST` дорівнює `catalog-db`", { doc: "Deployment/catalog", path: `${POD}.containers[name=app].env[name=DB_HOST].value`, eq: "catalog-db" }],
      ],
    }),
    lecture("k8s-day-two", L("Running a cluster: upgrades, quotas, costs", "Експлуатація кластера: оновлення, квоти, витрати")),
    configPractice({
      slug: "k8s-rbac-practice",
      title: L("Practice: Least privilege for CI", "Практика: найменші привілеї для CI"),
      file: "ci-rbac.yaml",
      format: "yaml",
      starter: `apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: ci
subjects:
  - kind: ServiceAccount
    name: default
    namespace: shop
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: cluster-admin
`,
      solution: `apiVersion: v1
kind: ServiceAccount
metadata:
  name: ci
  namespace: shop
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deployer
  namespace: shop
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "watch", "patch", "update"]
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: ci-deployer
  namespace: shop
subjects:
  - kind: ServiceAccount
    name: ci
    namespace: shop
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: deployer
`,
      checks: [
        ["account", "ServiceAccount `ci` in `shop`", "ServiceAccount `ci` у `shop`", { doc: "ServiceAccount/ci", path: "metadata.namespace", eq: "shop" }],
        ["deployments", "Role `deployer`: may change Deployments", "Role `deployer`: може змінювати Deployments", { doc: "Role/deployer", path: "metadata.namespace", eq: "shop" }, { doc: "Role/deployer", path: "rules.*", re: "(?=.*\"apiGroups\":\\[\"apps\"\\])(?=.*\"resources\":\\[\"deployments\"\\])(?=.*\"get\")(?=.*\"list\")(?=.*\"watch\")(?=.*\"patch\")(?=.*\"update\")" }],
        ["no-more", "…but not create or delete anything", "…але нічого не може створювати чи видаляти", { doc: "Role/deployer", path: "rules", not: "\"(create|delete|deletecollection|escalate|bind|impersonate)\"" }],
        ["pods", "Pods are read-only", "Поди лише для читання", { doc: "Role/deployer", path: "rules.*", re: "(?=.*\"apiGroups\":\\[\"\"\\])(?=.*\"resources\":\\[\"pods\"\\])(?=.*\"get\")(?=.*\"list\")(?=.*\"watch\")" }, { doc: "Role/deployer", path: "rules.*", not: "(?=.*\"pods\")(?=.*\"(patch|update)\")" }],
        ["binding", "RoleBinding `ci-deployer` gives `deployer` to `ci`", "RoleBinding `ci-deployer` дає `deployer` акаунту `ci`", { doc: "RoleBinding/ci-deployer", path: "metadata.namespace", eq: "shop" }, { doc: "RoleBinding/ci-deployer", path: "roleRef.kind", eq: "Role" }, { doc: "RoleBinding/ci-deployer", path: "roleRef.name", eq: "deployer" }, { doc: "RoleBinding/ci-deployer", path: "subjects[name=ci].kind", eq: "ServiceAccount" }],
        ["least", "No stars, Secrets or cluster-wide roles", "Без зірочок, Secrets і ролей на весь кластер", { not: "['\"]\\*['\"]|secrets|ClusterRole|cluster-admin" }],
      ],
    }),
    configPractice({
      slug: "helm-template",
      title: L("Practice: A Helm template", "Практика: шаблон Helm"),
      file: "templates/deployment.yaml",
      format: "text",
      starter: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop-api
spec:
  replicas: 2
  selector:
    matchLabels:
      app: shop-api
  template:
    metadata:
      labels:
        app: shop-api
    spec:
      containers:
        - name: api
          image: ghcr.io/acme/shop-api:1.4.2
          env:
            - name: LOG_LEVEL
              value: info
          resources:
            limits:
              memory: 256Mi
`,
      solution: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}-api
spec:
  replicas: {{ .Values.replicas }}
  selector:
    matchLabels:
      app: {{ .Release.Name }}-api
  template:
    metadata:
      labels:
        app: {{ .Release.Name }}-api
    spec:
      containers:
        - name: api
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag | default .Chart.AppVersion }}"
          env:
            {{- range $key, $value := .Values.env }}
            - name: {{ $key }}
              value: {{ $value | quote }}
            {{- end }}
          {{- with .Values.resources }}
          resources:
            {{- toYaml . | nindent 12 }}
          {{- end }}
`,
      checks: [
        ["name", "The name comes from the release", "Ім'я береться з релізу", { has: "^name: ['\"]?\\{\\{-? ?\\.Release\\.Name ?-?\\}\\}-api" }],
        ["replicas", "`replicas` comes from the values", "`replicas` береться зі значень", { has: "^replicas: \\{\\{-? ?\\.Values\\.replicas\\b" }],
        ["image", "The image is assembled, with `.Chart.AppVersion` by default", "Образ складено, типовий тег — `.Chart.AppVersion`", { has: "^image: .*\\.Values\\.image\\.repository.*:" }, { has: "\\.Values\\.image\\.tag ?\\| ?default \\.Chart\\.AppVersion|default \\.Chart\\.AppVersion \\.Values\\.image\\.tag" }],
        ["loop", "Variables are written in a `range` loop", "Змінні записуються в циклі `range`", { has: "\\{\\{-? ?range \\$(key|k|name), ?\\$(value|v|val) ?:= ?\\.Values\\.env ?-?\\}\\}" }],
        ["quote", "The values are quoted", "Значення взято в лапки", { has: "^value: \\{\\{-? ?(\\$\\w+ ?\\| ?quote|quote \\$\\w+) ?-?\\}\\}" }],
        ["resources", "Resources are copied with `toYaml` and `nindent`", "Ресурси копіюються через `toYaml` і `nindent`", { has: "toYaml (\\.|\\.Values\\.resources) ?\\| ?nindent \\d+" }],
        ["optional", "…and only if they are set", "…і лише якщо їх задано", { has: "\\{\\{-? ?(with|if) \\.Values\\.resources ?-?\\}\\}" }],
        ["balanced", "Every block is closed with `end`", "Кожен блок закрито через `end`", { has: "\\{\\{-? ?end ?-?\\}\\}", times: 2 }],
      ],
    }),
    quiz("k8s-advanced-quiz", L("Quiz: Kubernetes networking and operations", "Тест: мережа та експлуатація Kubernetes"), [
      q(
        "service-ip",
        L("What listens on the IP address of a Service?", "Що слухає IP-адресу Service?"),
        [
          L("The first pod of the Deployment", "Перший под у Deployment"),
          L("No process", "Жоден процес"),
          L("The API server", "API-сервер"),
          L("The ingress controller", "Ingress-контролер"),
        ],
        "b",
        L("No process: rules on every node redirect packets to ready pods", "Жоден процес: правила на кожному вузлі перенаправляють пакети готовим подам"),
      ),
      q(
        "grpc",
        L("After scaling a gRPC service to 5 pods, all the load still goes to one. Why?", "Після масштабування gRPC-сервісу до 5 подів усе навантаження йде на один. Чому?"),
        [
          L("gRPC doesn't support Kubernetes", "gRPC не підтримує Kubernetes"),
          L("The HPA is off", "HPA вимкнено"),
          L("The pods are on one node", "Поди на одному вузлі"),
          L("gRPC keeps one connection", "gRPC тримає одне з'єднання"),
        ],
        "d",
        L("A Service balances connections, and gRPC keeps one long connection", "Service балансує з'єднання, а gRPC тримає одне довге"),
      ),
      q(
        "drain-stuck",
        L("`kubectl drain` hangs. The application has one replica and a PDB with `minAvailable: 1`. Why?", "`kubectl drain` зависає. Застосунок має одну репліку та PDB із `minAvailable: 1`. Чому?"),
        [
          L("Evicting the only pod would break the PDB", "Виселення єдиного пода порушило б PDB"),
          L("The node is out of memory", "На вузлі бракує пам'яті"),
          L("`drain` needs `cluster-admin`", "`drain` потребує `cluster-admin`"),
          L("PDBs work only for StatefulSets", "PDB працює лише для StatefulSet"),
        ],
        "a",
      ),
      q(
        "upgrade",
        L("Which rules apply to upgrading a cluster?", "Які правила діють під час оновлення кластера?"),
        [
          L("Control plane first, then the nodes", "Спершу control plane, потім вузли"),
          L("One minor version at a time", "По одній мінорній версії"),
          L("All nodes at once, so it's over sooner", "Усі вузли одразу, щоб швидше"),
          L("Check beforehand which APIs are removed", "Наперед перевірити, які API видалено"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "operator",
        L("What is a Kubernetes operator?", "Що таке оператор Kubernetes?"),
        [
          L("An engineer on duty", "Черговий інженер"),
          L("A `kubectl` plugin", "Плагін до `kubectl`"),
          L("A controller with its own CRDs", "Контролер із власними CRD"),
          L("A load balancer", "Балансувальник"),
        ],
        "c",
        L("A controller that manages a complex application through its own resource kinds (CRDs)", "Контролер, що керує складним застосунком через власні види ресурсів (CRD)"),
      ),
      q(
        "mesh",
        L("When is a service mesh justified?", "Коли service mesh виправданий?"),
        [
          L("Always, it's a best practice", "Завжди, це найкраща практика"),
          L("With many services and a team", "Коли багато сервісів і є команда"),
          L("When there's only one service", "Коли сервіс лише один"),
          L("Instead of monitoring", "Замість моніторингу"),
        ],
        "b",
        L("With many services that need mTLS and traffic control, and a team to run it", "За багатьох сервісів, яким треба mTLS і керування трафіком, і команди, що його доглядатиме"),
      ),
      q(
        "memory-unit",
        L("What does `memory: 64m` in a manifest mean?", "Що означає `memory: 64m` у маніфесті?"),
        [L("64 megabytes", "64 мегабайти"), L("64 mebibytes", "64 мебібайти"), L("0.064 of a byte", "0,064 байта"), L("64 minutes", "64 хвилини")],
        "c",
      ),
    ]),
  ],
};

export const dataServicesModule: ModuleDef = {
  slug: "data-services",
  title: L("Databases, caches and queues in production", "Бази, кеші та черги в продакшні"),
  slides: [
    lecture("databases-in-production", L("Databases in production", "Бази даних у продакшні")),
    sqlPractice({
      slug: "db-roles-sql",
      title: L("Practice: Database rights", "Практика: права в базі"),
      setup: `CREATE TABLE customers (id int PRIMARY KEY, name text, email text, card_token text);
CREATE TABLE orders (id int PRIMARY KEY, customer_id int REFERENCES customers, total numeric);
CREATE TABLE payments (id int PRIMARY KEY, order_id int REFERENCES orders, amount numeric);
`,
      starter: `-- CREATE ROLE and GRANT go here


-- Keep this query: it shows every right that was granted
SELECT grantee, table_name, 'table' AS scope, string_agg(privilege_type, ', ' ORDER BY privilege_type) AS rights
FROM information_schema.role_table_grants
WHERE grantee LIKE 'shop_%'
GROUP BY grantee, table_name
UNION ALL
SELECT grantee, table_name, 'columns', string_agg(column_name, ', ' ORDER BY column_name)
FROM information_schema.role_column_grants
WHERE grantee = 'shop_support' AND privilege_type = 'SELECT'
GROUP BY grantee, table_name
ORDER BY 1, 2, 3;
`,
      solution: `CREATE ROLE shop_app;
GRANT SELECT, INSERT, UPDATE ON orders, customers TO shop_app;

CREATE ROLE shop_report;
GRANT SELECT ON orders TO shop_report;

CREATE ROLE shop_support;
GRANT SELECT (id, name, email) ON customers TO shop_support;

SELECT grantee, table_name, 'table' AS scope, string_agg(privilege_type, ', ' ORDER BY privilege_type) AS rights
FROM information_schema.role_table_grants
WHERE grantee LIKE 'shop_%'
GROUP BY grantee, table_name
UNION ALL
SELECT grantee, table_name, 'columns', string_agg(column_name, ', ' ORDER BY column_name)
FROM information_schema.role_column_grants
WHERE grantee = 'shop_support' AND privilege_type = 'SELECT'
GROUP BY grantee, table_name
ORDER BY 1, 2, 3;
`,
      expectedOutput: "   grantee    | table_name |  scope  |         rights\n--------------+------------+---------+------------------------\n shop_app     | customers  | table   | INSERT, SELECT, UPDATE\n shop_app     | orders     | table   | INSERT, SELECT, UPDATE\n shop_report  | orders     | table   | SELECT\n shop_support | customers  | columns | email, id, name\n(4 rows)\n",
    }),
    lecture("caching-queues", L("Caches, CDNs and queues", "Кеші, CDN і черги")),
    sqlPractice({
      slug: "queue-lag-sql",
      title: L("Practice: Will the queue ever empty?", "Практика: чи спорожніє черга?"),
      setup: `CREATE TABLE queue_stats (
  queue text NOT NULL,
  at timestamp NOT NULL,
  published int NOT NULL,
  processed int NOT NULL,
  PRIMARY KEY (queue, at)
);
INSERT INTO queue_stats VALUES
  ('emails',   '2026-03-02 10:05', 500, 400),
  ('emails',   '2026-03-02 10:10', 900, 400),
  ('emails',   '2026-03-02 10:15', 100, 400),
  ('emails',   '2026-03-02 10:20', 100, 250),
  ('invoices', '2026-03-02 10:05', 100, 100),
  ('invoices', '2026-03-02 10:10', 300, 120),
  ('invoices', '2026-03-02 10:15', 60, 240),
  ('reports',  '2026-03-02 10:05', 50, 40),
  ('reports',  '2026-03-02 10:10', 50, 40),
  ('reports',  '2026-03-02 10:15', 50, 45);
`,
      starter: `SELECT queue, sum(published) - sum(processed) AS backlog
FROM queue_stats
GROUP BY queue
ORDER BY queue;
`,
      solution: `WITH running AS (
  SELECT queue, at,
         processed - published AS speed,
         sum(published - processed) OVER (PARTITION BY queue ORDER BY at) AS backlog,
         row_number() OVER (PARTITION BY queue ORDER BY at DESC) AS rn
  FROM queue_stats
), peaks AS (
  SELECT queue, max(backlog) AS max_backlog FROM running GROUP BY queue
)
SELECT r.queue, r.backlog, p.max_backlog,
       CASE WHEN r.backlog = 0 THEN 0
            WHEN r.speed <= 0 THEN NULL
            ELSE ceil(r.backlog * 5.0 / r.speed)
       END AS drain_minutes
FROM running r
JOIN peaks p ON p.queue = r.queue
WHERE r.rn = 1
ORDER BY r.queue;
`,
      expectedOutput: "  queue   | backlog | max_backlog | drain_minutes\n----------+---------+-------------+---------------\n emails   |     150 |         600 |             5\n invoices |       0 |         180 |             0\n reports  |      25 |          25 | NULL\n(3 rows)\n",
    }),
    quiz("data-services-quiz", L("Quiz: Databases, caches and queues", "Тест: бази, кеші та черги"), [
      q(
        "connections",
        L("When traffic grows, HPA adds pods, and the database answers “too many clients already”. What helps?", "Коли трафік росте, HPA додає поди, а база відповідає «too many clients already». Що допоможе?"),
        [
          L("Even more pods", "Ще більше подів"),
          L("A connection pooler", "Пул з'єднань"),
          L("A bigger disk", "Більший диск"),
          L("Turning off TLS", "Вимкнення TLS"),
        ],
        "b",
        L("A connection pooler and a limit on pool size per pod", "Пулер з'єднань і обмеження пулу в кожному поді"),
      ),
      q(
        "lag",
        L("A user changes their name, and the next page shows the old one; after refreshing it's right. Why?", "Користувач змінює ім'я, а наступна сторінка показує старе; після оновлення все гаразд. Чому?"),
        [
          L("The replica hadn't caught up", "Репліка ще не наздогнала"),
          L("The transaction was rolled back", "Транзакцію відкотили"),
          L("The index is broken", "Зламано індекс"),
          L("The disk is full", "Диск заповнено"),
        ],
        "a",
        L("The read went to a replica that hadn't caught up yet", "Читання пішло на репліку, яка ще відставала"),
      ),
      q(
        "stampede",
        L("A popular cache key expires, and for a second the database is overloaded. What is this called?", "Популярний ключ кешу спливає, і на секунду база перевантажена. Як це називається?"),
        [L("Split brain", "Split brain"), L("Deadlock", "Deadlock"), L("Cache stampede", "Cache stampede"), L("Poison message", "Отруйне повідомлення")],
        "c",
      ),
      q(
        "at-least-once",
        L("A queue delivers “at least once”. What must the consumer be?", "Черга доставляє «at least once». Яким має бути споживач?"),
        [L("Fast", "Швидким"), L("Stateful", "Зі станом"), L("Single", "Єдиним"), L("Idempotent", "Ідемпотентним")],
        "d",
      ),
      q(
        "dlq",
        L("What is a dead-letter queue for?", "Навіщо потрібна dead-letter queue?"),
        [
          L("It isolates messages that keep failing", "Ізолює повідомлення, які постійно не вдаються"),
          L("It stores the history of all messages", "Зберігає історію всіх повідомлень"),
          L("It speeds up delivery", "Прискорює доставку"),
          L("It encrypts messages", "Шифрує повідомлення"),
        ],
        "a",
        L("It isolates messages that keep failing, so they don't block the others", "Ізолює повідомлення, які постійно не вдаються, щоб не блокували інші"),
      ),
      q(
        "cdn-headers",
        L("Which files can safely be cached for a year?", "Які файли можна безпечно кешувати на рік?"),
        [
          L("`index.html`", "`index.html`"),
          L("`app.3f9a2c.js` (the hash of the content is in the name)", "`app.3f9a2c.js` (у назві хеш вмісту)"),
          L("The answer of `/api/cart`", "Відповідь `/api/cart`"),
          L("`logo.8d41e0.svg`", "`logo.8d41e0.svg`"),
        ],
        ["b", "d"],
      ),
      q(
        "split-brain",
        L("What is split brain in a database cluster?", "Що таке split brain у кластері бази?"),
        [
          L("Data is split between two disks", "Дані поділено між двома дисками"),
          L("Two nodes both act as the primary", "Два вузли водночас вважають себе основними"),
          L("Reading and writing are on different nodes", "Читання й запис на різних вузлах"),
          L("A query uses two indexes", "Запит використовує два індекси"),
        ],
        "b",
        L("Two nodes both think they're the primary and accept writes", "Два вузли вважають себе primary й приймають записи"),
      ),
      q(
        "kafka",
        L("How does Kafka differ from an ordinary queue?", "Чим Kafka відрізняється від звичайної черги?"),
        [
          L("Messages can be read again", "Повідомлення можна читати знову"),
          L("It has only one consumer", "У неї лише один споживач"),
          L("It deletes a message after reading", "Видаляє повідомлення після читання"),
          L("It works without a network", "Працює без мережі"),
        ],
        "a",
        L("Messages are kept for a set time and can be read again", "Повідомлення зберігаються певний час, і їх можна перечитати"),
      ),
    ]),
  ],
};
