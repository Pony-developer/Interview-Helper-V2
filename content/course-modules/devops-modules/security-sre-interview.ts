import type { ModuleDef } from "../types";
import { backupScript, securityScan } from "./extra-practices";
import { configPractice, L, lecture, q, quiz, sqlPractice } from "./shared";

const POD = "spec.template.spec";

export const devsecopsModule: ModuleDef = {
  slug: "devsecops",
  title: L("DevSecOps: security in the pipeline", "DevSecOps: безпека в конвеєрі"),
  slides: [
    lecture("devsecops", L("Shifting security left", "Безпека з перших кроків")),
    lecture("secrets-management", L("Managing secrets", "Керування секретами")),
    lecture("supply-chain", L("The software supply chain", "Ланцюг постачання програм")),
    configPractice({
      slug: "locked-down-pod",
      title: L("Practice: A locked-down pod", "Практика: захищений под"),
      file: "reports.yaml",
      format: "yaml",
      starter: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: reports
spec:
  selector:
    matchLabels:
      app: reports
  template:
    metadata:
      labels:
        app: reports
    spec:
      containers:
        - name: app
          image: ghcr.io/acme/reports:1.2.0
          securityContext:
            privileged: true
          volumeMounts:
            - name: docker
              mountPath: /var/run/docker.sock
      volumes:
        - name: docker
          hostPath:
            path: /var/run/docker.sock
`,
      solution: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: reports
spec:
  selector:
    matchLabels:
      app: reports
  template:
    metadata:
      labels:
        app: reports
    spec:
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: app
          image: ghcr.io/acme/reports:1.2.0
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          volumeMounts:
            - name: tmp
              mountPath: /tmp
      volumes:
        - name: tmp
          emptyDir: {}
`,
      checks: [
        ["non-root", "Runs as the non-root user `10001`", "Працює від непривілейованого користувача `10001`", { path: `${POD}.securityContext.runAsNonRoot`, eq: true }, { path: `${POD}.securityContext.runAsUser`, eq: 10001 }],
        ["seccomp", "The seccomp profile `RuntimeDefault`", "Профіль seccomp `RuntimeDefault`", { path: `${POD}.securityContext.seccompProfile.type`, eq: "RuntimeDefault" }],
        ["escalation", "Can't gain more rights", "Не може отримати більше прав", { path: `${POD}.containers[name=app].securityContext.allowPrivilegeEscalation`, eq: false }],
        ["read-only", "The file system is read-only", "Файлова система лише для читання", { path: `${POD}.containers[name=app].securityContext.readOnlyRootFilesystem`, eq: true }],
        ["capabilities", "All capabilities are dropped", "Усі capabilities відкинуто", { path: `${POD}.containers[name=app].securityContext.capabilities.drop.*`, eq: "ALL" }],
        ["tmp", "`/tmp` is a writable `emptyDir`", "`/tmp` — том `emptyDir` для запису", { path: `${POD}.volumes.emptyDir` }, { path: `${POD}.containers[name=app].volumeMounts.mountPath`, re: "^/tmp/?$" }],
        ["token", "No token of the Kubernetes API", "Немає токена API Kubernetes", { path: `${POD}.automountServiceAccountToken`, eq: false }],
        ["dangerous", "No privileged mode, no Docker socket", "Без привілейованого режиму й сокета Docker", { doc: "Deployment/reports", path: `${POD}.containers.securityContext.privileged`, not: "true" }, { doc: "Deployment/reports", path: `${POD}.volumes.hostPath`, exists: false }, { not: "docker\\.sock" }],
      ],
    }),
    securityScan,
    quiz("devsecops-quiz", L("Quiz: DevSecOps", "Тест: DevSecOps"), [
      q(
        "shift-left",
        L("What does “shift left” mean?", "Що означає «shift left»?"),
        [
          L("Moving servers to another region", "Перенесення серверів в інший регіон"),
          L("Checking security as early as possible", "Перевіряти безпеку якомога раніше"),
          L("Writing code from left to right", "Писати код зліва направо"),
          L("Passing security to a contractor", "Передати безпеку підряднику"),
        ],
        "b",
      ),
      q(
        "sast-dast",
        L("How does SAST differ from DAST?", "Чим SAST відрізняється від DAST?"),
        [
          L("Only DAST needs a running application", "Лише DAST потребує запущеного застосунку"),
          L("SAST is for Java, DAST for Python", "SAST для Java, DAST для Python"),
          L("SAST checks images, DAST checks networks", "SAST перевіряє образи, DAST — мережі"),
          L("DAST is free", "DAST безкоштовний"),
        ],
        "a",
        L("SAST analyses code without running it, DAST attacks a running application", "SAST аналізує код без запуску, DAST атакує запущений застосунок"),
      ),
      q(
        "leaked",
        L("An API key was pushed to Git. What is the first step?", "API-ключ надіслали в Git. Який перший крок?"),
        [
          L("Delete the file with a new commit", "Видалити файл новим комітом"),
          L("Rewrite the history", "Переписати історію"),
          L("Make the repository private", "Зробити репозиторій приватним"),
          L("Revoke the key and issue a new one", "Відкликати ключ і видати новий"),
        ],
        "d",
      ),
      q(
        "sbom",
        L("What is an SBOM for?", "Для чого потрібен SBOM?"),
        [
          L("To speed up the build", "Щоб прискорити збірку"),
          L("To encrypt the image", "Щоб зашифрувати образ"),
          L("To know what is inside", "Щоб знати, що всередині"),
          L("To store passwords", "Щоб зберігати паролі"),
        ],
        "c",
        L("To know quickly which components are inside and whether a new vulnerability affects you", "Щоб швидко знати, які компоненти всередині й чи зачіпає вас нова вразливість"),
      ),
      q(
        "identity",
        L("What is the advantage of workload identity over a password in a vault?", "Яка перевага workload identity над паролем у сховищі?"),
        [
          L("There is no long-lived secret that could leak", "Немає довгоживучого секрету, який може витекти"),
          L("It needs no rotation by hand", "Не потрібна ручна ротація"),
          L("It works without authentication", "Працює без автентифікації"),
          L("It solves the “secret zero” problem", "Розв'язує проблему «secret zero»"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "supply",
        L("Which measures protect from supply chain attacks?", "Які заходи захищають від атак на ланцюг постачання?"),
        [
          L("Lock files and pinned versions", "Lock-файли та зафіксовані версії"),
          L("Always installing the newest version within minutes", "Завжди встановлювати найновішу версію за лічені хвилини"),
          L("Signing images and verifying the signature in the cluster", "Підпис образів і його перевірка в кластері"),
          L("Minimum rights for the pipeline", "Мінімальні права конвеєра"),
        ],
        ["a", "c", "d"],
      ),
      q(
        "triage",
        L("A scanner found a “critical” in a package that's never called and not reachable from outside. A “medium” is on the public login page. What's first?", "Сканер знайшов «critical» у пакеті, який ніколи не викликається й недосяжний ззовні. «Medium» — на публічній сторінці входу. Що спершу?"),
        [
          L("The critical: severity is all that matters", "Critical: важить лише рівень"),
          L("The medium: real risk depends on reachability", "Medium: справжній ризик залежить від досяжності"),
          L("Neither", "Жодного"),
          L("Turn the scanner off", "Вимкнути сканер"),
        ],
        "b",
      ),
    ]),
  ],
};

export const sreModule: ModuleDef = {
  slug: "sre",
  title: L("SRE: incidents and reliability", "SRE: інциденти та надійність"),
  slides: [
    lecture("incidents", L("Incidents and postmortems", "Інциденти та постмортеми")),
    sqlPractice({
      slug: "incident-sql",
      title: L("Practice: The quarterly incident review", "Практика: квартальний огляд інцидентів"),
      setup: `CREATE TABLE deployments (
  id int PRIMARY KEY,
  service text NOT NULL,
  deployed_at timestamp NOT NULL
);
CREATE TABLE alerts (
  id int PRIMARY KEY,
  service text NOT NULL,
  severity text NOT NULL,
  started_at timestamp NOT NULL,
  detected_at timestamp NOT NULL,
  acknowledged_at timestamp NOT NULL,
  restored_at timestamp NOT NULL
);
INSERT INTO deployments VALUES
  (1, 'payments', '2026-01-12 10:00'),
  (2, 'catalog',  '2026-01-20 15:00'),
  (3, 'payments', '2026-02-03 09:30'),
  (4, 'payments', '2026-02-03 09:45'),
  (5, 'search',   '2026-03-09 18:00');
INSERT INTO alerts VALUES
  (1, 'payments', 'SEV1', '2026-01-12 10:12', '2026-01-12 10:14', '2026-01-12 10:17', '2026-01-12 10:42'),
  (2, 'catalog',  'SEV2', '2026-01-20 16:30', '2026-01-20 16:40', '2026-01-20 16:55', '2026-01-20 17:30'),
  (3, 'payments', 'SEV1', '2026-02-03 10:00', '2026-02-03 10:06', '2026-02-03 10:07', '2026-02-03 11:30'),
  (4, 'catalog',  'SEV2', '2026-03-09 18:10', '2026-03-09 18:30', '2026-03-09 18:35', '2026-03-09 18:50'),
  (5, 'search',   'SEV2', '2026-03-09 18:30', '2026-03-09 18:33', '2026-03-09 18:43', '2026-03-09 19:10'),
  (6, 'search',   'SEV3', '2026-03-15 08:00', '2026-03-15 09:30', '2026-03-15 10:00', '2026-03-15 14:00');
`,
      starter: `SELECT severity, count(*) AS incidents
FROM alerts
GROUP BY severity
ORDER BY severity;
`,
      solution: `SELECT severity,
       count(*) AS incidents,
       round(avg(extract(epoch FROM detected_at - started_at)) / 60) AS mttd,
       round(avg(extract(epoch FROM acknowledged_at - detected_at)) / 60) AS mtta,
       round(avg(extract(epoch FROM restored_at - started_at)) / 60) AS mttr,
       round(100.0 * count(*) FILTER (WHERE EXISTS (
         SELECT 1 FROM deployments d
         WHERE d.service = a.service
           AND a.started_at BETWEEN d.deployed_at AND d.deployed_at + interval '30 minutes'
       )) / count(*)) AS after_deploy_pct
FROM alerts a
GROUP BY severity
ORDER BY severity;
`,
      expectedOutput: " severity | incidents | mttd | mtta | mttr | after_deploy_pct\n----------+-----------+------+------+------+------------------\n SEV1     |         2 |    4 |    2 |   60 |              100\n SEV2     |         3 |   11 |   10 |   47 |               33\n SEV3     |         1 |   90 |   30 |  360 |                0\n(3 rows)\n",
    }),
    lecture("reliability-dr", L("Backups, recovery and resilience", "Резервні копії, відновлення та стійкість")),
    backupScript,
    quiz("sre-quiz", L("Quiz: Incidents and reliability", "Тест: інциденти та надійність"), [
      q(
        "first",
        L("Ten minutes after a release users began to see errors. What do you do first?", "Через десять хвилин після релізу користувачі почали бачити помилки. Що робите спершу?"),
        [
          L("Read all the logs to find the cause", "Читаю всі логи, щоб знайти причину"),
          L("Roll back, then investigate", "Відкочую, потім розслідую"),
          L("Find who wrote the code", "Шукаю автора коду"),
          L("Wait: it may pass", "Чекаю: може, мине"),
        ],
        "b",
      ),
      q(
        "blameless",
        L("Why is a postmortem blameless?", "Чому постмортем пишуть без звинувачень?"),
        [
          L("So that people speak openly", "Щоб люди говорили відверто"),
          L("Because nobody is ever responsible", "Бо ніхто ні за що не відповідає"),
          L("To make the document shorter", "Щоб документ був коротшим"),
          L("The law requires it", "Цього вимагає закон"),
        ],
        "a",
        L("So that people speak openly and the system gets fixed", "Щоб люди говорили відверто, а систему виправили"),
      ),
      q(
        "rpo-rto",
        L("The business says: “we may lose at most 15 minutes of data and be down for at most 2 hours”. Which is it?", "Бізнес каже: «можемо втратити щонайбільше 15 хвилин даних і лежати щонайбільше 2 години». Що це?"),
        [
          L("RTO = 15 min, RPO = 2 h", "RTO = 15 хв, RPO = 2 год"),
          L("SLA = 15 min, SLO = 2 h", "SLA = 15 хв, SLO = 2 год"),
          L("RPO = 15 min, RTO = 2 h", "RPO = 15 хв, RTO = 2 год"),
          L("MTTR = 15 min, MTTD = 2 h", "MTTR = 15 хв, MTTD = 2 год"),
        ],
        "c",
      ),
      q(
        "replica",
        L("Why doesn't a database replica replace a backup?", "Чому репліка бази не замінює резервної копії?"),
        [
          L("Replicas are slower", "Репліки повільніші"),
          L("A replica holds only half of the data", "На репліці лише половина даних"),
          L("Replicas can't be read", "З реплік не можна читати"),
          L("A `DELETE` reaches it at once", "`DELETE` одразу доходить до неї"),
        ],
        "d",
        L("An accidental `DELETE` reaches the replica immediately", "Випадковий `DELETE` одразу потрапляє й на репліку"),
      ),
      q(
        "retry",
        L("Why add growing pauses and jitter to retries?", "Навіщо додавати до повторів зростання пауз і jitter?"),
        [
          L("To spread the clients' load", "Щоб розподілити навантаження"),
          L("To save money on traffic", "Щоб заощадити на трафіку"),
          L("It's required by HTTP", "Цього вимагає HTTP"),
          L("So the logs look nicer", "Щоб логи були гарнішими"),
        ],
        "a",
        L("So that thousands of clients don't finish off a recovering service at the same moment", "Щоб тисячі клієнтів водночас не добили сервіс, що відновлюється"),
      ),
      q(
        "breaker",
        L("What does a circuit breaker do?", "Що робить circuit breaker?"),
        [
          L("Restarts a broken service", "Перезапускає зламаний сервіс"),
          L("Pauses calls to a failing service", "Призупиняє виклики до збійного сервісу"),
          L("Encrypts the connection", "Шифрує з'єднання"),
          L("Turns off the electricity", "Вимикає електрику"),
        ],
        "b",
        L("For a while stops calling a service that keeps failing", "На якийсь час припиняє викликати сервіс, що постійно дає збій"),
      ),
      q(
        "commander",
        L("What does the incident commander do?", "Що робить incident commander?"),
        [
          L("Coordinates people and takes decisions", "Координує людей і ухвалює рішення"),
          L("Fixes the code alone", "Сам виправляє код"),
          L("Makes sure updates are sent regularly", "Стежить, щоб регулярно надсилалися оновлення"),
          L("Looks for the guilty", "Шукає винних"),
        ],
        ["a", "c"],
      ),
    ]),
  ],
};

export const devopsInterviewModule: ModuleDef = {
  slug: "devops-interview",
  title: L("The DevOps interview", "Співбесіда з DevOps"),
  slides: [
    lecture("interview-junior", L("Interview questions: Junior", "Питання співбесіди: Junior")),
    lecture("interview-middle-senior", L("Interview questions: Middle and Senior", "Питання співбесіди: Middle і Senior")),
    lecture("troubleshooting-scenarios", L("Scenario questions: “Imagine that…”", "Сценарні питання: «Уявіть, що…»")),
    configPractice({
      slug: "final-release",
      title: L("Practice: The final challenge", "Практика: фінальне випробування"),
      file: "orders.yaml",
      format: "yaml",
      maxScore: 10,
      starter: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders
spec:
  selector:
    matchLabels:
      app: orders
  template:
    metadata:
      labels:
        app: orders
    spec:
      containers:
        - name: app
          image: ghcr.io/acme/orders:2.0.0
          ports:
            - containerPort: 8080
`,
      solution: `apiVersion: v1
kind: ConfigMap
metadata:
  name: orders-config
data:
  LOG_LEVEL: info
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders
spec:
  strategy:
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: orders
  template:
    metadata:
      labels:
        app: orders
    spec:
      securityContext:
        runAsNonRoot: true
      containers:
        - name: app
          image: ghcr.io/acme/orders:2.0.0
          ports:
            - containerPort: 8080
          envFrom:
            - configMapRef:
                name: orders-config
          env:
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: orders-db
                  key: password
          livenessProbe:
            httpGet:
              path: /healthz
              port: 8080
          readinessProbe:
            httpGet:
              path: /ready
              port: 8080
          resources:
            requests:
              cpu: 100m
              memory: 128Mi
            limits:
              memory: 256Mi
          securityContext:
            allowPrivilegeEscalation: false
---
apiVersion: v1
kind: Service
metadata:
  name: orders
spec:
  selector:
    app: orders
  ports:
    - port: 80
      targetPort: 8080
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: orders
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: orders
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: orders
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: orders
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
`,
      checks: [
        ["deployment", "Deployment `orders` with the image `2.0.0`, port `8080`, label `app: orders`", "Deployment `orders` з образом `2.0.0`, портом `8080`, міткою `app: orders`", { doc: "Deployment/orders", path: `${POD}.containers[name=app].image`, eq: "ghcr.io/acme/orders:2.0.0" }, { doc: "Deployment/orders", path: `${POD}.containers[name=app].ports.containerPort`, eq: 8080 }, { doc: "Deployment/orders", path: "spec.selector.matchLabels.app", eq: "orders" }, { doc: "Deployment/orders", path: "spec.template.metadata.labels.app", eq: "orders" }],
        ["rolling", "Updates without downtime: `maxUnavailable: 0`", "Оновлення без простою: `maxUnavailable: 0`", { doc: "Deployment/orders", path: "spec.strategy.rollingUpdate.maxUnavailable", re: "^0%?$" }, { doc: "Deployment/orders", path: "spec.strategy.rollingUpdate.maxSurge", not: "^0%?$" }],
        ["probes", "Liveness on `/healthz`, readiness on `/ready`", "Liveness на `/healthz`, readiness на `/ready`", { doc: "Deployment/orders", path: `${POD}.containers[name=app].livenessProbe.httpGet.path`, eq: "/healthz" }, { doc: "Deployment/orders", path: `${POD}.containers[name=app].livenessProbe.httpGet.port`, eq: 8080 }, { doc: "Deployment/orders", path: `${POD}.containers[name=app].readinessProbe.httpGet.path`, eq: "/ready" }, { doc: "Deployment/orders", path: `${POD}.containers[name=app].readinessProbe.httpGet.port`, eq: 8080 }],
        ["resources", "CPU and memory requests, a memory limit", "Requests для CPU та пам'яті, ліміт пам'яті", { doc: "Deployment/orders", path: `${POD}.containers[name=app].resources.requests.cpu` }, { doc: "Deployment/orders", path: `${POD}.containers[name=app].resources.requests.memory`, re: "^\\d+(Mi|Gi)$" }, { doc: "Deployment/orders", path: `${POD}.containers[name=app].resources.limits.memory`, re: "^\\d+(Mi|Gi)$" }],
        ["security", "Non-root, no privilege escalation", "Не root, без підвищення прав", { doc: "Deployment/orders", path: `${POD}`, re: "\"runAsNonRoot\":true" }, { doc: "Deployment/orders", path: `${POD}.containers[name=app].securityContext.allowPrivilegeEscalation`, eq: false }, { doc: "Deployment/orders", path: `${POD}.containers.securityContext.privileged`, not: "true" }],
        ["config", "ConfigMap `orders-config`, loaded whole", "ConfigMap `orders-config`, завантажений цілком", { doc: "ConfigMap/orders-config", path: "data.LOG_LEVEL", eq: "info" }, { doc: "Deployment/orders", path: `${POD}.containers[name=app].envFrom.configMapRef.name`, eq: "orders-config" }],
        ["secret", "`DB_PASSWORD` from the Secret `orders-db`", "`DB_PASSWORD` із Secret `orders-db`", { doc: "Deployment/orders", path: `${POD}.containers[name=app].env[name=DB_PASSWORD].valueFrom.secretKeyRef.name`, eq: "orders-db" }, { doc: "Deployment/orders", path: `${POD}.containers[name=app].env[name=DB_PASSWORD].valueFrom.secretKeyRef.key`, eq: "password" }],
        ["service", "Service `orders`: 80 → 8080", "Service `orders`: 80 → 8080", { doc: "Service/orders", path: "spec.selector.app", eq: "orders" }, { doc: "Service/orders", path: "spec.ports.port", eq: 80 }, { doc: "Service/orders", path: "spec.ports.targetPort", eq: 8080 }],
        ["pdb", "At least 2 pods stay available", "Доступні щонайменше 2 поди", { doc: "PodDisruptionBudget/orders", path: "spec.minAvailable", eq: 2 }, { doc: "PodDisruptionBudget/orders", path: "spec.selector.matchLabels.app", eq: "orders" }],
        ["hpa", "The HPA owns the number of pods: 3 to 10, CPU 70 %", "Кількістю подів керує HPA: від 3 до 10, CPU 70 %", { doc: "HorizontalPodAutoscaler/orders", path: "spec.scaleTargetRef.name", eq: "orders" }, { doc: "HorizontalPodAutoscaler/orders", path: "spec.minReplicas", eq: 3 }, { doc: "HorizontalPodAutoscaler/orders", path: "spec.maxReplicas", eq: 10 }, { doc: "HorizontalPodAutoscaler/orders", path: "spec.metrics.resource.target.averageUtilization", eq: 70 }, { doc: "Deployment/orders", path: "spec.replicas", exists: false }],
      ],
    }),
    quiz("devops-final-quiz", L("Final quiz: DevOps", "Підсумковий тест: DevOps"), [
      q(
        "works-local",
        L("“It works on my machine, but not on the server.” Which practice fights this best?", "«У мене працює, а на сервері ні». Яка практика найкраще з цим бореться?"),
        [
          L("Longer testing by hand", "Довше ручне тестування"),
          L("The same container image in all environments", "Однаковий образ контейнера в усіх середовищах"),
          L("Giving developers access to production", "Доступ розробників до продакшну"),
          L("A bigger server", "Потужніший сервер"),
        ],
        "b",
      ),
      q(
        "502-release",
        L("Users see 502 only during the few seconds of each release in Kubernetes. What should be checked?", "Користувачі бачать 502 лише кілька секунд під час кожного релізу в Kubernetes. Що перевірити?"),
        [
          L("The readiness probe", "Readiness-пробу"),
          L("Handling of SIGTERM and the preStop pause", "Обробку SIGTERM і паузу preStop"),
          L("The size of the ConfigMap", "Розмір ConfigMap"),
          L("`maxUnavailable` in the update strategy", "`maxUnavailable` у стратегії оновлення"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "slow-low-cpu",
        L("A service is slow, though CPU is at 10 %. The most likely explanation?", "Сервіс повільний, хоча CPU на 10 %. Найімовірніше пояснення?"),
        [
          L("It is waiting", "Він чекає"),
          L("It needs more CPU cores", "Йому потрібно більше ядер"),
          L("The monitoring is broken", "Моніторинг зламаний"),
          L("The image is too large", "Образ завеликий"),
        ],
        "a",
        L("It is waiting: for the database, another service or a lock", "Він чекає: на базу, інший сервіс чи блокування"),
      ),
      q(
        "manual-fix",
        L("At night an engineer fixed production by hand in the cloud console. What must be done in the morning?", "Уночі інженер виправив продакшн руками в консолі хмари. Що треба зробити вранці?"),
        [
          L("Nothing, it works", "Нічого, воно працює"),
          L("Forbid access to everybody", "Заборонити доступ усім"),
          L("Rebuild the server", "Перебудувати сервер"),
          L("Put the change into the code", "Внести зміну в код"),
        ],
        "d",
        L("Put the change into the code, otherwise the next apply will undo it", "Внести зміну в код, інакше наступний apply її скасує"),
      ),
      q(
        "safe-release",
        L("Which technique lets you hide a broken feature from users within seconds without deploying?", "Який прийом дає сховати зламану функцію від користувачів за секунди без розгортання?"),
        [
          L("Blue/green", "Blue/green"),
          L("A feature flag", "Прапорець функціональності (feature flag)"),
          L("A matrix build", "Матрична збірка"),
          L("An HPA", "HPA"),
        ],
        "b",
      ),
      q(
        "immutable",
        L("Which are examples of immutable infrastructure?", "Що є прикладами незмінної інфраструктури?"),
        [
          L("Logging in by SSH to update a package", "Увійти через SSH і оновити пакет"),
          L("Replacing pods with a new version of the image", "Замінити поди новою версією образу"),
          L("Building a new VM image and replacing the machines", "Зібрати новий образ VM і замінити машини"),
          L("Editing nginx.conf on a running server", "Редагувати nginx.conf на працюючому сервері"),
        ],
        ["b", "c"],
      ),
      q(
        "who-changed",
        L("In a GitOps team someone asks: “Who changed the number of replicas last Tuesday?” Where do you look?", "У команді з GitOps питають: «Хто минулого вівторка змінив кількість реплік?» Де дивитися?"),
        [
          L("In `kubectl top`", "У `kubectl top`"),
          L("In the Docker logs", "У логах Docker"),
          L("In the Git history", "В історії Git"),
          L("In Prometheus", "У Prometheus"),
        ],
        "c",
        L("In the Git history of the manifests", "В історії Git репозиторію маніфестів"),
      ),
      q(
        "nines",
        L("About how much downtime per month does 99.9 % availability allow?", "Скільки приблизно простою на місяць дозволяє доступність 99,9 %?"),
        [L("4 minutes", "4 хвилини"), L("43 minutes", "43 хвилини"), L("7 hours", "7 годин"), L("3 days", "3 дні")],
        "b",
      ),
      q(
        "pipeline-slow",
        L("A pipeline takes 50 minutes. What will speed it up without lowering quality?", "Конвеєр триває 50 хвилин. Що прискорить його без втрати якості?"),
        [
          L("Caching dependencies", "Кешування залежностей"),
          L("Running independent jobs in parallel", "Паралельний запуск незалежних завдань"),
          L("Deleting the tests", "Видалення тестів"),
          L("Running cheap checks first", "Дешеві перевірки спершу"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "unknown",
        L("At an interview you're asked about a tool you don't know. The best answer?", "На співбесіді питають про інструмент, якого ви не знаєте. Найкраща відповідь?"),
        [
          L("Make something up confidently", "Впевнено щось вигадати"),
          L("Keep silent", "Промовчати"),
          L("Say it's useless", "Сказати, що він непотрібний"),
          L("Admit it and compare", "Визнати й порівняти"),
        ],
        "d",
        L("Say so honestly, compare with what you know and explain how you'd find out", "Чесно сказати, порівняти зі знайомим і пояснити, як би з'ясували"),
      ),
    ]),
  ],
};
