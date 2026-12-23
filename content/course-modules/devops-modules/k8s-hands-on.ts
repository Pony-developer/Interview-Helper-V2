import type { ModuleDef } from "../types";
import { configPractice, L, lecture, q, quiz } from "./shared";

/**
 * A hands-on path from two empty servers to a site on its own domain over HTTPS: DNS, k3s, kubectl from a
 * laptop, Deployments and Services, images in GHCR, configuration, Ingress with Traefik and cert-manager.
 * The other Kubernetes modules explain each object in depth; this one puts them together in order.
 */
export const k8sHandsOnModule: ModuleDef = {
  slug: "kubernetes-hands-on",
  title: L("Kubernetes hands-on: your own cluster with k3s", "Kubernetes на практиці: власний кластер на k3s"),
  slides: [
    lecture("k3s-lab-plan", L("The plan: from two servers to HTTPS", "План: від двох серверів до HTTPS")),
    lecture("domain-dns", L("A domain and DNS", "Домен і DNS")),
    configPractice({
      slug: "dns-zone",
      title: L("Practice: Point the domain at the cluster", "Практика: спрямувати домен на кластер"),
      file: "example.com.zone",
      format: "text",
      starter: `$TTL 86400
@     IN  A      198.51.100.7
www   IN  A      198.51.100.7
mail  IN  A      198.51.100.20
@     IN  MX 10  mail.example.com.
`,
      solution: `$TTL 300
@     IN  A      203.0.113.10
www   IN  CNAME  example.com.
mail  IN  A      198.51.100.20
@     IN  MX 10  mail.example.com.
@     IN  CAA 0 issue "letsencrypt.org"
`,
      checks: [
        ["ttl", "The default TTL is lowered to `300` seconds for the move", "TTL за замовчуванням знижено до `300` секунд на час переїзду", { has: "^\\$TTL 300$" }],
        ["apex", "The domain itself (`@`) points to the master node `203.0.113.10`", "Сам домен (`@`) вказує на головний вузол `203.0.113.10`", { has: "^@ (\\d+ )?IN A 203\\.0\\.113\\.10$" }],
        ["www", "`www` is an alias (CNAME) of `example.com.`", "`www` — псевдонім (CNAME) для `example.com.`", { has: "^www (\\d+ )?IN CNAME example\\.com\\.$" }],
        ["old-ip", "Nothing of the site points to the old server `198.51.100.7` any more", "Ніщо із сайту більше не вказує на старий сервер `198.51.100.7`", { not: "198\\.51\\.100\\.7" }],
        ["mail", "Mail is untouched: the `mail` A record and the MX record stay", "Пошту не зачеплено: A-запис `mail` і MX-запис лишаються", { has: "^mail (\\d+ )?IN A 198\\.51\\.100\\.20$" }, { has: "^@ (\\d+ )?IN MX 10 mail\\.example\\.com\\.$" }],
        ["caa", "A CAA record allows only Let's Encrypt to issue certificates", "Запис CAA дозволяє видавати сертифікати лише Let's Encrypt", { has: '^@ (\\d+ )?IN CAA 0 issue "letsencrypt\\.org"$' }],
      ],
    }),
    lecture("k3s-install", L("Installing k3s and joining a worker", "Установлення k3s і приєднання воркера")),
    configPractice({
      slug: "k3s-setup-script",
      title: L("Practice: A script that builds the cluster", "Практика: скрипт, що збирає кластер"),
      file: "setup-cluster.sh",
      format: "shell",
      starter: `#!/usr/bin/env bash
set -euo pipefail

MASTER=203.0.113.10
WORKER=203.0.113.11

# 1. Install the k3s server on the master

# 2. Read the join token from the master

# 3. Join the worker to the cluster

# 4. Copy the kubeconfig to this laptop and point it at the master

kubectl get nodes
`,
      solution: `#!/usr/bin/env bash
set -euo pipefail

MASTER=203.0.113.10
WORKER=203.0.113.11

# 1. Install the k3s server on the master
ssh root@$MASTER "curl -sfL https://get.k3s.io | sh -"

# 2. Read the join token from the master
TOKEN=$(ssh root@$MASTER "cat /var/lib/rancher/k3s/server/node-token")

# 3. Join the worker to the cluster
ssh root@$WORKER "curl -sfL https://get.k3s.io | K3S_URL=https://$MASTER:6443 K3S_TOKEN=$TOKEN sh -"

# 4. Copy the kubeconfig to this laptop and point it at the master
mkdir -p ~/.kube
scp root@$MASTER:/etc/rancher/k3s/k3s.yaml ~/.kube/lab.yaml
sed -i "s/127.0.0.1/$MASTER/" ~/.kube/lab.yaml
chmod 600 ~/.kube/lab.yaml
export KUBECONFIG=~/.kube/lab.yaml

kubectl get nodes
`,
      checks: [
        ["server", "The master runs the k3s installer from `https://get.k3s.io`", "На головному вузлі запускається інсталятор k3s із `https://get.k3s.io`", { has: "ssh \\S*\\$MASTER\\S* .*curl -sfL https://get\\.k3s\\.io \\| (sudo )?sh" }],
        ["token", "The join token is read from `/var/lib/rancher/k3s/server/node-token`", "Токен приєднання читається з `/var/lib/rancher/k3s/server/node-token`", { has: "/var/lib/rancher/k3s/server/node-token" }],
        ["agent", "The worker installs k3s with `K3S_URL` pointing to the master on port `6443` and `K3S_TOKEN`", "Воркер установлює k3s із `K3S_URL`, що вказує на майстер і порт `6443`, та `K3S_TOKEN`", { has: "ssh \\S*\\$WORKER\\S* .*K3S_URL=https://(\\$MASTER|\\$\\{MASTER\\}|203\\.0\\.113\\.10):6443" }, { has: "K3S_TOKEN=\\S+" }],
        ["kubeconfig", "The kubeconfig `/etc/rancher/k3s/k3s.yaml` is copied to the laptop with `scp`", "kubeconfig `/etc/rancher/k3s/k3s.yaml` копіюється на ноутбук через `scp`", { has: "^scp .*/etc/rancher/k3s/k3s\\.yaml" }],
        ["address", "`127.0.0.1` in the copy is replaced with the master's address", "`127.0.0.1` у копії замінено на адресу майстра", { has: "sed .*127\\.0\\.0\\.1.*(\\$MASTER|\\$\\{MASTER\\}|203\\.0\\.113\\.10)" }],
        ["private", "The copy is readable only by its owner (`chmod 600`), never `777`", "Копію може читати лише власник (`chmod 600`), а не `777`", { has: "chmod 600" }, { not: "chmod 7" }],
        ["order", "The steps go in order: server, token, worker, kubeconfig, check", "Кроки йдуть по черзі: сервер, токен, воркер, kubeconfig, перевірка", { order: ["get\\.k3s\\.io \\| (sudo )?sh", "node-token", "K3S_URL", "k3s\\.yaml", "kubectl get nodes"] }],
      ],
    }),
    configPractice({
      slug: "kubeconfig-lab",
      title: L("Practice: kubectl on your laptop", "Практика: kubectl на ноутбуці"),
      file: "~/.kube/config",
      format: "yaml",
      starter: `apiVersion: v1
kind: Config
clusters:
  - name: default
    cluster:
      certificate-authority-data: LS0tLS1CRUdJTi...
      server: https://127.0.0.1:6443
users:
  - name: default
    user:
      client-certificate-data: LS0tLS1CRUdJTi...
      client-key-data: LS0tLS1CRUdJTi...
contexts:
  - name: default
    context:
      cluster: default
      user: default
current-context: default
`,
      solution: `apiVersion: v1
kind: Config
clusters:
  - name: lab
    cluster:
      certificate-authority-data: LS0tLS1CRUdJTi...
      server: https://203.0.113.10:6443
users:
  - name: lab-admin
    user:
      client-certificate-data: LS0tLS1CRUdJTi...
      client-key-data: LS0tLS1CRUdJTi...
contexts:
  - name: lab
    context:
      cluster: lab
      user: lab-admin
      namespace: shop
current-context: lab
`,
      checks: [
        ["server", "The cluster is called `lab` and points to `https://203.0.113.10:6443`", "Кластер зветься `lab` і вказує на `https://203.0.113.10:6443`", { path: "clusters[name=lab].cluster.server", eq: "https://203.0.113.10:6443" }],
        ["ca", "The cluster keeps its certificate authority: no `insecure-skip-tls-verify`", "Кластер зберігає свій центр сертифікації: жодного `insecure-skip-tls-verify`", { path: "clusters[name=lab].cluster.certificate-authority-data" }, { path: "clusters.cluster.insecure-skip-tls-verify", exists: false }],
        ["user", "The user is renamed `lab-admin`, so it won't clash with other clusters", "Користувача перейменовано на `lab-admin`, щоб не конфліктував з іншими кластерами", { path: "users[name=lab-admin].user.client-key-data" }],
        ["context", "A context `lab` joins the cluster `lab`, the user `lab-admin` and the namespace `shop`", "Контекст `lab` поєднує кластер `lab`, користувача `lab-admin` і простір імен `shop`", { path: "contexts[name=lab].context.cluster", eq: "lab" }, { path: "contexts[name=lab].context.user", eq: "lab-admin" }, { path: "contexts[name=lab].context.namespace", eq: "shop" }],
        ["current", "`lab` is the current context", "`lab` — поточний контекст", { path: "current-context", eq: "lab" }],
        ["no-default", "Nothing is called `default` any more", "Більше ніщо не зветься `default`", { path: "clusters.name", not: "^default$" }, { path: "users.name", not: "^default$" }, { path: "contexts.name", not: "^default$" }],
      ],
    }),
    lecture("pod-to-iac", L("From a hand-made Pod to infrastructure as code", "Від поду вручну до інфраструктури як коду")),
    lecture("ship-the-app", L("Shipping the app: images, configuration and restarts", "Доставка застосунку: образи, конфігурація та перезапуски")),
    configPractice({
      slug: "lab-app-manifests",
      title: L("Practice: The backend in the cluster", "Практика: бекенд у кластері"),
      file: "backend.yaml",
      format: "yaml",
      starter: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: shop
spec:
  replicas: 1
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
        - name: backend
          image: ghcr.io/acme/backend:latest
          env:
            - name: DB_PASSWORD
              value: "s3cret"
`,
      solution: `apiVersion: v1
kind: ConfigMap
metadata:
  name: backend-config
  namespace: shop
data:
  PORT: "3000"
  CORS_ORIGIN: https://example.com
---
apiVersion: v1
kind: Secret
metadata:
  name: backend-secrets
  namespace: shop
type: Opaque
stringData:
  DB_PASSWORD: change-me-in-the-cluster
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: shop
spec:
  replicas: 2
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      imagePullSecrets:
        - name: ghcr-pull
      containers:
        - name: backend
          image: ghcr.io/acme/backend:1.3.0
          ports:
            - containerPort: 3000
          envFrom:
            - configMapRef:
                name: backend-config
            - secretRef:
                name: backend-secrets
          readinessProbe:
            httpGet:
              path: /health
              port: 3000
            periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: backend
  namespace: shop
spec:
  selector:
    app: backend
  ports:
    - port: 80
      targetPort: 3000
`,
      checks: [
        ["replicas", "Two replicas of `backend`, so one can die without downtime", "Дві репліки `backend`, щоб одна могла впасти без простою", { doc: "Deployment/backend", path: "spec.replicas", min: 2 }],
        ["tag", "The image is a fixed version from GHCR, not `latest`", "Образ — фіксована версія з GHCR, а не `latest`", { doc: "Deployment/backend", path: "spec.template.spec.containers[name=backend].image", re: "^ghcr\\.io/acme/backend:\\d+\\.\\d+\\.\\d+$" }],
        ["pull", "The private image is pulled with the secret `ghcr-pull`", "Приватний образ тягнеться із секретом `ghcr-pull`", { doc: "Deployment/backend", path: "spec.template.spec.imagePullSecrets.name", eq: "ghcr-pull" }],
        ["config", "A ConfigMap `backend-config` holds `PORT: \"3000\"` and `CORS_ORIGIN`", "ConfigMap `backend-config` містить `PORT: \"3000\"` і `CORS_ORIGIN`", { doc: "ConfigMap/backend-config", path: "data.PORT", eq: "3000" }, { doc: "ConfigMap/backend-config", path: "data.CORS_ORIGIN" }],
        ["secret", "`DB_PASSWORD` lives in the Secret `backend-secrets`, not in the Deployment", "`DB_PASSWORD` живе в Secret `backend-secrets`, а не в Deployment", { doc: "Secret/backend-secrets", path: "stringData.DB_PASSWORD" }, { doc: "Deployment/backend", path: "spec.template.spec.containers.env[name=DB_PASSWORD].value", exists: false }],
        ["env-from", "The container takes both with `envFrom`", "Контейнер бере обидва через `envFrom`", { doc: "Deployment/backend", path: "spec.template.spec.containers[name=backend].envFrom.configMapRef.name", eq: "backend-config" }, { doc: "Deployment/backend", path: "spec.template.spec.containers[name=backend].envFrom.secretRef.name", eq: "backend-secrets" }],
        ["ready", "A readiness probe asks `GET /health` on port `3000`", "Проба готовності запитує `GET /health` на порту `3000`", { doc: "Deployment/backend", path: "spec.template.spec.containers[name=backend].readinessProbe.httpGet.path", eq: "/health" }, { doc: "Deployment/backend", path: "spec.template.spec.containers[name=backend].readinessProbe.httpGet.port", eq: 3000 }],
        ["service", "A Service `backend` sends port `80` to the pods' port `3000`", "Service `backend` спрямовує порт `80` на порт подів `3000`", { doc: "Service/backend", path: "spec.selector.app", eq: "backend" }, { doc: "Service/backend", path: "spec.ports.port", eq: 80 }, { doc: "Service/backend", path: "spec.ports.targetPort", eq: 3000 }],
        ["namespace", "Everything lives in the namespace `shop`", "Усе живе в просторі імен `shop`", { path: "metadata.namespace", every: "^shop$" }],
      ],
    }),
    lecture("ingress-https", L("Ingress and HTTPS with cert-manager", "Ingress і HTTPS із cert-manager")),
    configPractice({
      slug: "ingress-tls",
      title: L("Practice: The site on its domain over HTTPS", "Практика: сайт на своєму домені через HTTPS"),
      file: "ingress.yaml",
      format: "yaml",
      starter: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
  namespace: shop
spec:
  rules:
    - host: example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: frontend
                port:
                  number: 80
`,
      solution: `apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: admin@example.com
    privateKeySecretRef:
      name: letsencrypt-prod-account
    solvers:
      - http01:
          ingress:
            ingressClassName: traefik
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
  namespace: shop
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - example.com
        - www.example.com
      secretName: shop-tls
  rules:
    - host: example.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: backend
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: frontend
                port:
                  number: 80
    - host: www.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: frontend
                port:
                  number: 80
`,
      checks: [
        ["issuer", "A ClusterIssuer `letsencrypt-prod` uses the production ACME server of Let's Encrypt", "ClusterIssuer `letsencrypt-prod` використовує робочий ACME-сервер Let's Encrypt", { doc: "ClusterIssuer/letsencrypt-prod", path: "spec.acme.server", eq: "https://acme-v02.api.letsencrypt.org/directory" }],
        ["email", "It has a contact e-mail and a secret for the account key", "Він має контактний e-mail і секрет для ключа облікового запису", { doc: "ClusterIssuer/letsencrypt-prod", path: "spec.acme.email", re: "^[^@\\s]+@[^@\\s]+\\.[a-z]+$" }, { doc: "ClusterIssuer/letsencrypt-prod", path: "spec.acme.privateKeySecretRef.name" }],
        ["solver", "The HTTP-01 challenge is answered through the `traefik` ingress class", "Виклик HTTP-01 обслуговується через клас Ingress `traefik`", { doc: "ClusterIssuer/letsencrypt-prod", path: "spec.acme.solvers.http01.ingress.ingressClassName", eq: "traefik" }],
        ["class", "The Ingress uses `ingressClassName: traefik`, the controller built into k3s", "Ingress використовує `ingressClassName: traefik`, контролер, вбудований у k3s", { doc: "Ingress/shop", path: "spec.ingressClassName", eq: "traefik" }],
        ["annotation", "The annotation `cert-manager.io/cluster-issuer` asks `letsencrypt-prod` for a certificate", "Анотація `cert-manager.io/cluster-issuer` просить сертифікат у `letsencrypt-prod`", { doc: "Ingress/shop", path: 'metadata.annotations["cert-manager.io/cluster-issuer"]', eq: "letsencrypt-prod" }],
        ["tls", "TLS covers `example.com` and `www.example.com` with the secret `shop-tls`", "TLS охоплює `example.com` і `www.example.com` із секретом `shop-tls`", { doc: "Ingress/shop", path: "spec.tls.hosts.*", eq: "example.com" }, { doc: "Ingress/shop", path: "spec.tls.hosts.*", eq: "www.example.com" }, { doc: "Ingress/shop", path: "spec.tls.secretName", eq: "shop-tls" }],
        ["api", "On `example.com`, `/api` goes to the Service `backend` on port `80`", "На `example.com` шлях `/api` веде до Service `backend` на порт `80`", { doc: "Ingress/shop", path: "spec.rules[host=example.com].http.paths[path=/api].backend.service.name", eq: "backend" }, { doc: "Ingress/shop", path: "spec.rules[host=example.com].http.paths[path=/api].backend.service.port.number", eq: 80 }],
        ["front", "Everything else on both hosts goes to `frontend`", "Решта на обох хостах веде до `frontend`", { doc: "Ingress/shop", path: "spec.rules[host=example.com].http.paths[path=/].backend.service.name", eq: "frontend" }, { doc: "Ingress/shop", path: "spec.rules[host=www.example.com].http.paths[path=/].backend.service.name", eq: "frontend" }],
      ],
    }),
    lecture("lab-to-production", L("From a lab cluster to production", "Від навчального кластера до продакшну")),
    quiz("k8s-hands-on-quiz", L("Quiz: Your own cluster with k3s", "Тест: власний кластер на k3s"), [
      q(
        "a-record",
        L("Which DNS record points `example.com` to the server `203.0.113.10`?", "Який DNS-запис спрямовує `example.com` на сервер `203.0.113.10`?"),
        [
          L("An `MX` record", "Запис `MX`"),
          L("A `CNAME` record on `@`", "Запис `CNAME` на `@`"),
          L("An `A` record", "Запис `A`"),
          L("A `TXT` record", "Запис `TXT`"),
        ],
        "c",
      ),
      q(
        "ttl",
        L("You'll move the site to a new server tomorrow. Why lower the TTL today?", "Завтра ви переносите сайт на новий сервер. Навіщо знизити TTL сьогодні?"),
        [
          L("Resolvers forget the old IP sooner", "Резолвери швидше забудуть стару адресу"),
          L("A low TTL makes the site faster", "Низький TTL пришвидшує сайт"),
          L("Let's Encrypt requires it", "Цього вимагає Let's Encrypt"),
          L("It turns on HTTPS", "Він вмикає HTTPS"),
        ],
        "a",
        L("So that resolvers forget the old address within minutes after the change, not after a day", "Щоб резолвери забули стару адресу за хвилини після зміни, а не за добу"),
      ),
      q(
        "join",
        L("What does a k3s agent need to join an existing cluster?", "Що потрібно агентові k3s, щоб приєднатися до наявного кластера?"),
        [
          L("Only the master's hostname", "Лише ім'я хоста майстра"),
          L("A copy of the master's kubeconfig", "Копія kubeconfig майстра"),
          L("The same domain name", "Те саме доменне ім'я"),
          L("The server URL and the node token", "URL сервера й токен вузла"),
        ],
        "d",
        L("The server URL on port 6443 and the node token from the master", "URL сервера на порту 6443 і токен вузла з майстра"),
      ),
      q(
        "kubeconfig",
        L("You copied `/etc/rancher/k3s/k3s.yaml` to your laptop, and `kubectl` can't connect. What is the usual cause?", "Ви скопіювали `/etc/rancher/k3s/k3s.yaml` на ноутбук, а `kubectl` не може під'єднатися. Яка звична причина?"),
        [
          L("The file has to be renamed to `config.json`", "Файл треба перейменувати на `config.json`"),
          L("The server address in it is still `127.0.0.1`", "Адреса сервера в ньому досі `127.0.0.1`"),
          L("kubectl works only on the master", "kubectl працює лише на майстрі"),
          L("The token has expired", "Токен прострочено"),
        ],
        "b",
      ),
      q(
        "self-heal",
        L("A pod of a Deployment with 3 replicas is deleted with `kubectl delete pod`. What happens?", "Под із Deployment на 3 репліки видалили через `kubectl delete pod`. Що станеться?"),
        [
          L("The ReplicaSet notices 2 of 3 and starts a new pod", "ReplicaSet бачить 2 із 3 і запускає новий под"),
          L("The Deployment shrinks to 2 replicas", "Deployment зменшується до 2 реплік"),
          L("Nothing until someone runs `kubectl apply` again", "Нічого, доки хтось знову не виконає `kubectl apply`"),
          L("The whole Deployment is deleted", "Видаляється весь Deployment"),
        ],
        "a",
      ),
      q(
        "configmap-restart",
        L("You changed a value in a ConfigMap that a Deployment reads with `envFrom`. Why does the app still see the old one?", "Ви змінили значення в ConfigMap, яку Deployment читає через `envFrom`. Чому застосунок досі бачить старе?"),
        [
          L("ConfigMaps are cached for a day", "ConfigMap кешуються на добу"),
          L("The change needs `kubectl apply` twice", "Зміну треба застосувати двічі"),
          L("They are read only at start", "Їх читають лише на старті"),
          L("Secrets override ConfigMaps", "Secret перекривають ConfigMap"),
        ],
        "c",
        L("Environment variables are read when a container starts; run `kubectl rollout restart deployment/<name>`", "Змінні середовища читаються під час старту контейнера; виконайте `kubectl rollout restart deployment/<name>`"),
      ),
      q(
        "secret-base64",
        L("What is true about a Kubernetes Secret by default?", "Що правда про Kubernetes Secret за замовчуванням?"),
        [
          L("It is encrypted with the cluster's key everywhere", "Його всюди зашифровано ключем кластера"),
          L("Its values are only base64-encoded", "Його значення лише закодовано в base64"),
          L("Nobody can read it, not even admins", "Його не може прочитати ніхто, навіть адміністратори"),
          L("It can be committed to Git safely", "Його можна безпечно комітити в Git"),
        ],
        "b",
        L("Its values are only base64-encoded: protect access with RBAC and encryption at rest", "Його значення лише закодовано в base64: захищайте доступ через RBAC і шифрування на диску"),
      ),
      q(
        "pull-secret",
        L("Pods are stuck in `ImagePullBackOff` with an image from a private GHCR repository. What is missing?", "Поди застрягли в `ImagePullBackOff` з образом із приватного репозиторію GHCR. Чого бракує?"),
        [
          L("A readiness probe", "Проби готовності"),
          L("A Service", "Service"),
          L("More replicas", "Більше реплік"),
          L("An `imagePullSecrets` entry", "Запису `imagePullSecrets`"),
        ],
        "d",
        L("A `docker-registry` Secret referenced in `imagePullSecrets`", "Secret типу `docker-registry`, указаного в `imagePullSecrets`"),
      ),
      q(
        "ingress-404",
        L("The domain opens, but Traefik answers 404. What does that tell you?", "Домен відкривається, але Traefik відповідає 404. Про що це свідчить?"),
        [
          L("DNS and the ingress controller work", "DNS і контролер Ingress працюють"),
          L("The server is down", "Сервер не працює"),
          L("The certificate has expired", "Сертифікат прострочено"),
          L("The pods are out of memory", "Подам бракує пам'яті"),
        ],
        "a",
        L("DNS and the ingress controller work; no Ingress rule matches this host or path", "DNS і контролер Ingress працюють; жодне правило Ingress не відповідає цьому хосту чи шляху"),
      ),
      q(
        "http01",
        L("cert-manager can't get a certificate through HTTP-01. Which conditions must hold?", "cert-manager не може отримати сертифікат через HTTP-01. Які умови мають виконуватися?"),
        [
          L("The domain's A record points to the cluster", "A-запис домену вказує на кластер"),
          L("Port 80 is reachable from the internet", "Порт 80 доступний з інтернету"),
          L("The app already serves HTTPS", "Застосунок уже працює через HTTPS"),
          L("The ClusterIssuer's solver uses the cluster's ingress class", "Розв'язувач у ClusterIssuer використовує клас Ingress кластера"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "staging",
        L("Why test with the Let's Encrypt staging server first?", "Навіщо спершу тестувати з тестовим (staging) сервером Let's Encrypt?"),
        [
          L("Its certificates are trusted by more browsers", "Його сертифікатам довіряє більше браузерів"),
          L("Production has strict rate limits", "У production суворі ліміти запитів"),
          L("Staging certificates live longer", "Тестові сертифікати живуть довше"),
          L("It is required before every renewal", "Цього вимагають перед кожним поновленням"),
        ],
        "b",
        L("Production has strict rate limits, and a broken setup can lock you out for a while", "У робочого сервера суворі обмеження частоти, і хибне налаштування може заблокувати вас на певний час"),
      ),
      q(
        "production-gaps",
        L("Which of these are still missing from a two-node lab cluster before production?", "Чого з цього ще бракує кластеру з двох вузлів перед продакшном?"),
        [
          L("Resource requests and limits for every pod", "Запитів і лімітів ресурсів для кожного пода"),
          L("Monitoring, alerts and backups of the cluster state", "Моніторингу, сповіщень і резервних копій стану кластера"),
          L("A highly available control plane", "Високодоступної площини керування"),
          L("A way to run containers at all", "Хоч якогось способу запускати контейнери"),
        ],
        ["a", "b", "c"],
      ),
    ]),
  ],
};
