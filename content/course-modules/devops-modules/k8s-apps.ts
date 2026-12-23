import type { ModuleDef } from "../types";
import { k8sStatefulset } from "./extra-practices";
import { configPractice, L, lecture, q, quiz } from "./shared";

const POD = "spec.template.spec";

export const k8sAppsModule: ModuleDef = {
  slug: "kubernetes-apps",
  title: L("Kubernetes: running real applications", "Kubernetes: справжні застосунки"),
  slides: [
    lecture("k8s-config-secrets", L("ConfigMaps and Secrets", "ConfigMap і Secret")),
    configPractice({
      slug: "k8s-config-practice",
      title: L("Practice: Move the settings out", "Практика: винести налаштування"),
      file: "shop.yaml",
      format: "yaml",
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
            - name: CACHE_TTL
              value: "300"
            - name: DB_PASSWORD
              value: qwerty123
`,
      solution: `apiVersion: v1
kind: ConfigMap
metadata:
  name: shop-config
data:
  LOG_LEVEL: info
  CACHE_TTL: "300"
---
apiVersion: apps/v1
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
          envFrom:
            - configMapRef:
                name: shop-config
          env:
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: shop-secrets
                  key: DB_PASSWORD
`,
      checks: [
        ["configmap", "ConfigMap `shop-config` with `LOG_LEVEL` and `CACHE_TTL`", "ConfigMap `shop-config` із `LOG_LEVEL` і `CACHE_TTL`", { doc: "ConfigMap/shop-config", path: "data.LOG_LEVEL", eq: "info" }, { doc: "ConfigMap/shop-config", path: "data.CACHE_TTL", eq: "300" }],
        ["string", "`CACHE_TTL` is a string (in quotes)", "`CACHE_TTL` — рядок (у лапках)", { has: "CACHE_TTL\"?: ?[\"']300[\"']" }],
        ["env-from", "The Deployment loads the ConfigMap with `envFrom`", "Deployment завантажує ConfigMap через `envFrom`", { doc: "Deployment/shop-api", path: `${POD}.containers[name=api].envFrom.configMapRef.name`, eq: "shop-config" }],
        ["secret", "`DB_PASSWORD` comes from the Secret through `secretKeyRef`", "`DB_PASSWORD` береться із Secret через `secretKeyRef`", { doc: "Deployment/shop-api", path: `${POD}.containers[name=api].env[name=DB_PASSWORD].valueFrom.secretKeyRef.name`, eq: "shop-secrets" }, { doc: "Deployment/shop-api", path: `${POD}.containers[name=api].env[name=DB_PASSWORD].valueFrom.secretKeyRef.key`, eq: "DB_PASSWORD" }],
        ["no-plain", "No plain values left in the Deployment, no Secret in the file", "У Deployment немає відкритих значень, у файлі немає Secret", { doc: "Deployment/shop-api", path: `${POD}.containers.env.value`, exists: false }, { not: "qwerty123|^kind: ?Secret" }],
      ],
    }),
    lecture("probes-resources", L("Probes and resources", "Проби та ресурси")),
    configPractice({
      slug: "k8s-probes-practice",
      title: L("Practice: A well-behaved pod", "Практика: вихований под"),
      file: "payments.yaml",
      format: "yaml",
      starter: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: payments
spec:
  replicas: 2
  selector:
    matchLabels:
      app: payments
  template:
    metadata:
      labels:
        app: payments
    spec:
      containers:
        - name: app
          image: ghcr.io/acme/payments:3.0.1
          ports:
            - containerPort: 8080
`,
      solution: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: payments
spec:
  replicas: 2
  selector:
    matchLabels:
      app: payments
  template:
    metadata:
      labels:
        app: payments
    spec:
      containers:
        - name: app
          image: ghcr.io/acme/payments:3.0.1
          ports:
            - containerPort: 8080
          startupProbe:
            httpGet:
              path: /healthz
              port: 8080
            periodSeconds: 5
            failureThreshold: 12
          livenessProbe:
            httpGet:
              path: /healthz
              port: 8080
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /ready
              port: 8080
            periodSeconds: 5
          resources:
            requests:
              cpu: 100m
              memory: 128Mi
            limits:
              memory: 256Mi
          lifecycle:
            preStop:
              exec:
                command: ["sleep", "5"]
`,
      checks: [
        ["startup", "`startupProbe` on `/healthz:8080`, at least 60 seconds to start", "`startupProbe` на `/healthz:8080`, щонайменше 60 секунд на старт", { path: `${POD}.containers[name=app].startupProbe.httpGet.path`, eq: "/healthz" }, { path: `${POD}.containers[name=app].startupProbe.httpGet.port`, eq: 8080 }, { path: `${POD}.containers[name=app].startupProbe.periodSeconds`, min: 5 }, { path: `${POD}.containers[name=app].startupProbe.failureThreshold`, min: 12 }],
        ["liveness", "`livenessProbe` on `/healthz:8080`", "`livenessProbe` на `/healthz:8080`", { path: `${POD}.containers[name=app].livenessProbe.httpGet.path`, eq: "/healthz" }, { path: `${POD}.containers[name=app].livenessProbe.httpGet.port`, eq: 8080 }],
        ["readiness", "`readinessProbe` on `/ready:8080`", "`readinessProbe` на `/ready:8080`", { path: `${POD}.containers[name=app].readinessProbe.httpGet.path`, eq: "/ready" }, { path: `${POD}.containers[name=app].readinessProbe.httpGet.port`, eq: 8080 }],
        ["requests", "Requests: CPU `100m`, memory `128Mi`", "Requests: CPU `100m`, пам'ять `128Mi`", { path: `${POD}.containers[name=app].resources.requests.cpu`, re: "^(100m|0\\.1)$" }, { path: `${POD}.containers[name=app].resources.requests.memory`, eq: "128Mi" }],
        ["limit", "Memory limit `256Mi`", "Ліміт пам'яті `256Mi`", { path: `${POD}.containers[name=app].resources.limits.memory`, eq: "256Mi" }],
        ["prestop", "`preStop` sleeps 5 seconds", "`preStop` чекає 5 секунд", { path: `${POD}.containers[name=app].lifecycle.preStop`, re: "sleep\\W+5|\"seconds\":5" }],
      ],
    }),
    lecture("rollouts-scaling", L("Rolling updates and autoscaling", "Поступові оновлення та автомасштабування")),
    configPractice({
      slug: "k8s-autoscale-practice",
      title: L("Practice: Ready for Black Friday", "Практика: готові до Чорної п'ятниці"),
      file: "shop.yaml",
      format: "yaml",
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
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: shop-api
`,
      solution: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop-api
spec:
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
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
          resources:
            requests:
              cpu: 200m
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: shop-api
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: shop-api
  minReplicas: 3
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: shop-api
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: shop-api
`,
      checks: [
        ["rolling", "Rolling update with `maxUnavailable: 0` and `maxSurge: 1`", "Поступове оновлення з `maxUnavailable: 0` і `maxSurge: 1`", { doc: "Deployment/shop-api", path: "spec.strategy.rollingUpdate.maxUnavailable", re: "^0%?$" }, { doc: "Deployment/shop-api", path: "spec.strategy.rollingUpdate.maxSurge", eq: 1 }],
        ["replicas", "The Deployment no longer sets `replicas`", "Deployment більше не задає `replicas`", { doc: "Deployment/shop-api", path: "spec.replicas", exists: false }, { doc: "Deployment/shop-api", path: "spec.selector.matchLabels.app", eq: "shop-api" }],
        ["request", "The container requests `200m` of CPU", "Контейнер просить `200m` CPU", { doc: "Deployment/shop-api", path: `${POD}.containers[name=api].resources.requests.cpu`, re: "^(200m|0\\.2)$" }],
        ["hpa", "The HPA scales this Deployment from 3 to 20 pods", "HPA масштабує цей Deployment від 3 до 20 подів", { doc: "HorizontalPodAutoscaler/shop-api", path: "apiVersion", eq: "autoscaling/v2" }, { doc: "HorizontalPodAutoscaler/shop-api", path: "spec.scaleTargetRef.kind", eq: "Deployment" }, { doc: "HorizontalPodAutoscaler/shop-api", path: "spec.scaleTargetRef.name", eq: "shop-api" }, { doc: "HorizontalPodAutoscaler/shop-api", path: "spec.minReplicas", eq: 3 }, { doc: "HorizontalPodAutoscaler/shop-api", path: "spec.maxReplicas", eq: 20 }],
        ["target", "The target is 70 % of CPU", "Ціль — 70 % CPU", { doc: "HorizontalPodAutoscaler/shop-api", path: "spec.metrics.resource.name", eq: "cpu" }, { doc: "HorizontalPodAutoscaler/shop-api", path: "spec.metrics.resource.target.averageUtilization", eq: 70 }],
        ["pdb", "The disruption budget keeps 2 pods of `app: shop-api`", "Disruption budget зберігає 2 поди `app: shop-api`", { doc: "PodDisruptionBudget/shop-api", path: "apiVersion", eq: "policy/v1" }, { doc: "PodDisruptionBudget/shop-api", path: "spec.minAvailable", eq: 2 }, { doc: "PodDisruptionBudget/shop-api", path: "spec.selector.matchLabels.app", eq: "shop-api" }],
      ],
    }),
    lecture("k8s-stateful-jobs", L("Storage, StatefulSets and Jobs", "Сховище, StatefulSet і Job")),
    configPractice({
      slug: "k8s-cronjob",
      title: L("Practice: Nightly backups", "Практика: нічні резервні копії"),
      file: "backup.yaml",
      format: "yaml",
      starter: `apiVersion: batch/v1
kind: CronJob
metadata:
  name: db-backup
spec:
  schedule: "* * * * *"
`,
      solution: `apiVersion: batch/v1
kind: CronJob
metadata:
  name: db-backup
spec:
  schedule: "30 2 * * *"
  concurrencyPolicy: Forbid
  successfulJobsHistoryLimit: 3
  jobTemplate:
    spec:
      backoffLimit: 2
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: backup
              image: ghcr.io/acme/pg-backup:2.1
              env:
                - name: PGPASSWORD
                  valueFrom:
                    secretKeyRef:
                      name: db-credentials
                      key: password
              volumeMounts:
                - name: backups
                  mountPath: /backups
          volumes:
            - name: backups
              persistentVolumeClaim:
                claimName: backups
`,
      checks: [
        ["kind", "A `batch/v1` CronJob named `db-backup`", "CronJob `batch/v1` на ім'я `db-backup`", { doc: "CronJob/db-backup", path: "apiVersion", eq: "batch/v1" }],
        ["schedule", "Every day at 02:30", "Щодня о 02:30", { doc: "CronJob", path: "spec.schedule", re: "^30 0?2 \\* \\* (\\*|0-6)$" }],
        ["forbid", "Runs don't overlap", "Запуски не накладаються", { doc: "CronJob", path: "spec.concurrencyPolicy", eq: "Forbid" }],
        ["retry", "At most 2 retries, `restartPolicy: OnFailure`", "Не більше 2 повторів, `restartPolicy: OnFailure`", { doc: "CronJob", path: "spec.jobTemplate.spec.backoffLimit", eq: 2 }, { doc: "CronJob", path: "spec.jobTemplate.spec.template.spec.restartPolicy", eq: "OnFailure" }],
        ["history", "Keeps 3 successful Jobs", "Зберігає 3 успішні Job", { doc: "CronJob", path: "spec.successfulJobsHistoryLimit", eq: 3 }],
        ["container", "The container `backup` and its image", "Контейнер `backup` і його образ", { doc: "CronJob", path: "spec.jobTemplate.spec.template.spec.containers[name=backup].image", eq: "ghcr.io/acme/pg-backup:2.1" }],
        ["secret", "`PGPASSWORD` from the Secret `db-credentials`", "`PGPASSWORD` із Secret `db-credentials`", { doc: "CronJob", path: "spec.jobTemplate.spec.template.spec.containers.env[name=PGPASSWORD].valueFrom.secretKeyRef.name", eq: "db-credentials" }, { doc: "CronJob", path: "spec.jobTemplate.spec.template.spec.containers.env[name=PGPASSWORD].valueFrom.secretKeyRef.key", eq: "password" }],
        ["volume", "The claim `backups` is mounted at `/backups`", "PVC `backups` під'єднано до `/backups`", { doc: "CronJob", path: "spec.jobTemplate.spec.template.spec.volumes.persistentVolumeClaim.claimName", eq: "backups" }, { doc: "CronJob", path: "spec.jobTemplate.spec.template.spec.containers.volumeMounts.mountPath", re: "^/backups/?$" }],
      ],
    }),
    k8sStatefulset,
    quiz("k8s-apps-quiz", L("Quiz: Applications in Kubernetes", "Тест: застосунки в Kubernetes"), [
      q(
        "probe-diff",
        L("What happens when a readiness probe fails (liveness is fine)?", "Що станеться, коли не проходить readiness-проба (liveness у нормі)?"),
        [
          L("The container is restarted", "Контейнер перезапустять"),
          L("The pod is moved to another node", "Под перенесуть на інший вузол"),
          L("The pod stops receiving traffic", "Под перестає отримувати трафік"),
          L("The Deployment is rolled back", "Deployment відкотиться"),
        ],
        "c",
        L("The pod stops receiving traffic but keeps running", "Под перестане отримувати трафік, але працюватиме"),
      ),
      q(
        "liveness-db",
        L("Why is it dangerous to check the database in a liveness probe?", "Чому небезпечно перевіряти базу в liveness-пробі?"),
        [
          L("A short outage restarts all pods", "Короткий збій перезапустить усі поди"),
          L("It is slower than the readiness probe", "Вона повільніша за readiness"),
          L("Probes can't use the network", "Проби не можуть користуватися мережею"),
          L("It overloads etcd", "Вона перевантажує etcd"),
        ],
        "a",
        L("A short database problem restarts all pods at once", "Коротка проблема з базою перезапустить усі поди одразу"),
      ),
      q(
        "limits",
        L("A container exceeds its limits. What happens?", "Контейнер перевищив ліміти. Що станеться?"),
        [
          L("CPU: killed; memory: slowed down", "CPU: вб'ють; пам'ять: сповільнять"),
          L("Both: the pod is rescheduled", "Обидва: под перенесуть"),
          L("Nothing, limits are advice", "Нічого, ліміти — лише порада"),
          L("CPU: throttled; memory: killed (OOMKilled)", "CPU: сповільнять; пам'ять: вб'ють (OOMKilled)"),
        ],
        "d",
      ),
      q(
        "secret-base64",
        L("Is a Kubernetes Secret encrypted?", "Чи зашифрований Secret у Kubernetes?"),
        [
          L("Yes, with the cluster's certificate", "Так, сертифікатом кластера"),
          L("No, it is only base64", "Ні, це лише base64"),
          L("Yes, with SHA-256", "Так, за допомогою SHA-256"),
          L("Only in the `default` namespace", "Лише в просторі `default`"),
        ],
        "b",
        L("No, it is only base64; you need RBAC and encryption at rest", "Ні, це лише base64; потрібні RBAC і шифрування на диску"),
      ),
      q(
        "configmap-env",
        L("You edited a ConfigMap that pods read through environment variables, but nothing changed. Why?", "Ви змінили ConfigMap, який поди читають через змінні середовища, але нічого не змінилося. Чому?"),
        [
          L("ConfigMaps are immutable", "ConfigMap незмінні"),
          L("The scheduler caches them", "Планувальник їх кешує"),
          L("Variables are read once at start", "Змінні читаються раз на старті"),
          L("Only Secrets can be changed", "Змінювати можна лише Secret"),
        ],
        "c",
        L("Variables are read once at start: restart the pods", "Змінні читаються раз на старті: перезапустіть поди"),
      ),
      q(
        "hpa",
        L("An HPA targets 50 % CPU. Now 4 pods run at 100 %. How many pods will it ask for?", "HPA має ціль 50 % CPU. Зараз 4 поди працюють на 100 %. Скільки подів він попросить?"),
        [L("5", "5"), L("6", "6"), L("8", "8"), L("16", "16")],
        "c",
      ),
      q(
        "statefulset",
        L("What does a StatefulSet give that a Deployment doesn't?", "Що дає StatefulSet, чого немає в Deployment?"),
        [
          L("Stable pod names", "Сталі імена подів"),
          L("A separate disk for each pod", "Окремий диск для кожного пода"),
          L("Automatic database replication", "Автоматичну реплікацію бази"),
          L("Ordered start and stop", "Упорядкований старт і зупинку"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "stuck-rollout",
        L("A new version never passes its readiness probe. What happens to a rolling update with `maxUnavailable: 0`?", "Нова версія не проходить readiness-пробу. Що буде з поступовим оновленням за `maxUnavailable: 0`?"),
        [
          L("It stops; old pods keep serving users", "Воно зупиниться; старі поди обслуговуватимуть користувачів"),
          L("All old pods are removed anyway", "Усі старі поди все одно видаляться"),
          L("The cluster deletes the Deployment", "Кластер видалить Deployment"),
          L("The traffic goes to the new pods", "Трафік піде на нові поди"),
        ],
        "a",
      ),
    ]),
  ],
};
