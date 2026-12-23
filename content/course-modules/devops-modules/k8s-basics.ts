import type { ModuleDef } from "../types";
import { configPractice, L, lecture, q, quiz } from "./shared";

export const k8sBasicsModule: ModuleDef = {
  slug: "kubernetes-basics",
  title: L("Kubernetes: the basics", "Kubernetes: основи"),
  slides: [
    lecture("k8s-architecture", L("How Kubernetes works", "Як працює Kubernetes")),
    lecture("pods-deployments", L("Pods and Deployments", "Поди та Deployment")),
    configPractice({
      slug: "k8s-first-deployment",
      title: L("Practice: Your first Deployment", "Практика: перший Deployment"),
      file: "deployment.yaml",
      format: "yaml",
      starter: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop-api
spec:
`,
      solution: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop-api
spec:
  replicas: 3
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
          ports:
            - containerPort: 3000
          env:
            - name: LOG_LEVEL
              value: info
`,
      checks: [
        ["kind", "An `apps/v1` Deployment named `shop-api`", "Deployment `apps/v1` на ім'я `shop-api`", { doc: "Deployment/shop-api", path: "apiVersion", eq: "apps/v1" }],
        ["replicas", "Three replicas", "Три репліки", { doc: "Deployment", path: "spec.replicas", eq: 3 }],
        ["labels", "The selector and the pod template both use `app: shop-api`", "Селектор і шаблон пода мають `app: shop-api`", { doc: "Deployment", path: "spec.selector.matchLabels.app", eq: "shop-api" }, { doc: "Deployment", path: "spec.template.metadata.labels.app", eq: "shop-api" }],
        ["container", "The container `api` runs `ghcr.io/acme/shop-api:1.4.2`", "Контейнер `api` запускає `ghcr.io/acme/shop-api:1.4.2`", { doc: "Deployment", path: "spec.template.spec.containers[name=api].image", eq: "ghcr.io/acme/shop-api:1.4.2" }],
        ["port", "The container port is `3000`", "Порт контейнера — `3000`", { doc: "Deployment", path: "spec.template.spec.containers[name=api].ports.containerPort", eq: 3000 }],
        ["env", "`LOG_LEVEL` is `info`", "`LOG_LEVEL` дорівнює `info`", { doc: "Deployment", path: "spec.template.spec.containers[name=api].env[name=LOG_LEVEL].value", eq: "info" }],
      ],
    }),
    lecture("services-ingress", L("Services and Ingress", "Service та Ingress")),
    configPractice({
      slug: "k8s-service-ingress",
      title: L("Practice: Open the shop to the world", "Практика: відкрити магазин світові"),
      file: "network.yaml",
      format: "yaml",
      starter: `apiVersion: v1
kind: Service
metadata:
  name: shop-api
spec:
---
apiVersion: v1
kind: Service
metadata:
  name: shop-web
spec:
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
spec:
`,
      solution: `apiVersion: v1
kind: Service
metadata:
  name: shop-api
spec:
  selector:
    app: shop-api
  ports:
    - port: 80
      targetPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: shop-web
spec:
  selector:
    app: shop-web
  ports:
    - port: 80
      targetPort: 80
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - shop.example.com
      secretName: shop-tls
  rules:
    - host: shop.example.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: shop-api
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: shop-web
                port:
                  number: 80
`,
      checks: [
        ["api-service", "Service `shop-api`: 80 → 3000 for `app: shop-api`", "Service `shop-api`: 80 → 3000 для `app: shop-api`", { doc: "Service/shop-api", path: "spec.selector.app", eq: "shop-api" }, { doc: "Service/shop-api", path: "spec.ports.port", eq: 80 }, { doc: "Service/shop-api", path: "spec.ports.targetPort", eq: 3000 }],
        ["web-service", "Service `shop-web`: 80 for `app: shop-web`", "Service `shop-web`: 80 для `app: shop-web`", { doc: "Service/shop-web", path: "spec.selector.app", eq: "shop-web" }, { doc: "Service/shop-web", path: "spec.ports.port", eq: 80 }],
        ["internal", "Both Services are internal (ClusterIP)", "Обидва Service внутрішні (ClusterIP)", { doc: "Service/shop-api", path: "spec.type", not: "NodePort|LoadBalancer" }, { doc: "Service/shop-web", path: "spec.type", not: "NodePort|LoadBalancer" }],
        ["ingress", "Ingress `shop`, class `nginx`, host `shop.example.com`", "Ingress `shop`, клас `nginx`, хост `shop.example.com`", { doc: "Ingress/shop", path: "spec.ingressClassName", eq: "nginx" }, { doc: "Ingress/shop", path: "apiVersion", eq: "networking.k8s.io/v1" }, { doc: "Ingress/shop", path: "spec.rules.host", eq: "shop.example.com" }],
        ["path-api", "`/api` goes to `shop-api:80`", "`/api` веде до `shop-api:80`", { doc: "Ingress", path: "spec.rules.http.paths[path=/api].backend.service.name", eq: "shop-api" }, { doc: "Ingress", path: "spec.rules.http.paths[path=/api].backend.service.port.number", eq: 80 }, { doc: "Ingress", path: "spec.rules.http.paths[path=/api].pathType", eq: "Prefix" }],
        ["path-web", "`/` goes to `shop-web:80`", "`/` веде до `shop-web:80`", { doc: "Ingress", path: "spec.rules.http.paths[path=/].backend.service.name", eq: "shop-web" }, { doc: "Ingress", path: "spec.rules.http.paths[path=/].backend.service.port.number", eq: 80 }, { doc: "Ingress", path: "spec.rules.http.paths[path=/].pathType", eq: "Prefix" }],
        ["tls", "HTTPS with the secret `shop-tls`", "HTTPS із секретом `shop-tls`", { doc: "Ingress", path: "spec.tls.secretName", eq: "shop-tls" }, { doc: "Ingress", path: "spec.tls.hosts.*", eq: "shop.example.com" }],
      ],
    }),
    lecture("kubectl-debugging", L("Debugging with kubectl", "Діагностика з kubectl")),
    quiz("k8s-basics-quiz", L("Quiz: Kubernetes basics", "Тест: основи Kubernetes"), [
      q(
        "desired",
        L("A node with one of three replicas dies. What happens?", "Вузол з однією з трьох реплік помер. Що станеться?"),
        [
          L("The service stops until an engineer acts", "Сервіс зупиниться, доки не втрутиться інженер"),
          L("Kubernetes starts the missing pod on another node", "Kubernetes запустить под, якого бракує, на іншому вузлі"),
          L("The other two pods restart", "Два інші поди перезапустяться"),
          L("The Deployment is rolled back", "Deployment відкотиться"),
        ],
        "b",
      ),
      q(
        "etcd",
        L("Which component stores the state of the cluster?", "Який компонент зберігає стан кластера?"),
        [
          L("kubelet", "kubelet"),
          L("kube-scheduler", "kube-scheduler"),
          L("kube-proxy", "kube-proxy"),
          L("etcd", "etcd"),
        ],
        "d",
      ),
      q(
        "pod-direct",
        L("Why create a Deployment rather than a bare Pod?", "Навіщо створювати Deployment, а не окремий Pod?"),
        [
          L("It recreates lost pods", "Відтворює втрачені поди"),
          L("A Pod can't have an IP address", "Pod не може мати IP-адреси"),
          L("A Pod can hold only one container", "Pod може містити лише один контейнер"),
          L("Deployments start faster", "Deployment стартує швидше"),
        ],
        "a",
        L("It recreates lost pods and does rolling updates", "Він відтворює втрачені поди й робить поступові оновлення"),
      ),
      q(
        "no-endpoints",
        L("A Service has no endpoints. Likely causes?", "У Service немає endpoints. Ймовірні причини?"),
        [
          L("The selector doesn't match the pods' labels", "Селектор не збігається з мітками подів"),
          L("No pod passes its readiness probe", "Жоден под не проходить readiness-пробу"),
          L("The Service is of type ClusterIP", "Service має тип ClusterIP"),
          L("There are too many replicas", "Забагато реплік"),
        ],
        ["a", "b"],
      ),
      q(
        "crashloop",
        L("A pod is in `CrashLoopBackOff`. What is the best first command?", "Под у стані `CrashLoopBackOff`. Яка команда найкраща першою?"),
        [
          L("`kubectl delete pod`", "`kubectl delete pod`"),
          L("`kubectl scale --replicas=0`", "`kubectl scale --replicas=0`"),
          L("`kubectl logs --previous`", "`kubectl logs --previous`"),
          L("`kubectl top nodes`", "`kubectl top nodes`"),
        ],
        "c",
      ),
      q(
        "pending",
        L("A pod stays `Pending`. What does it usually mean?", "Под залишається в `Pending`. Що це зазвичай означає?"),
        [
          L("The application crashed", "Застосунок упав"),
          L("The image doesn't exist", "Образу не існує"),
          L("The readiness probe fails", "Не проходить readiness-проба"),
          L("No node has room for it", "Жоден вузол не має для нього місця"),
        ],
        "d",
        L("No node satisfies its requirements, for example free memory", "Жоден вузол не задовольняє вимог, наприклад вільної пам'яті"),
      ),
      q(
        "ingress",
        L("You created an Ingress, but nothing happens. What is probably missing?", "Ви створили Ingress, але нічого не відбувається. Чого, ймовірно, бракує?"),
        [
          L("An ingress controller in the cluster", "Ingress-контролера в кластері"),
          L("A NodePort for every pod", "NodePort для кожного пода"),
          L("A second control plane", "Другого control plane"),
          L("A DaemonSet with the application", "DaemonSet із застосунком"),
        ],
        "a",
      ),
      q(
        "target-port",
        L("In a Service, `port: 80` and `targetPort: 3000` mean…", "У Service `port: 80` і `targetPort: 3000` означають…"),
        [
          L("the container listens on 80, the node on 3000", "контейнер слухає 80, вузол — 3000"),
          L("the Service can take 80 to 3000 connections", "Service приймає від 80 до 3000 з'єднань"),
          L("the Service's 80 leads to the pods' 3000", "80 сервісу веде на 3000 подів"),
          L("port 3000 is open to the internet", "порт 3000 відкрито в інтернет"),
        ],
        "c",
        L("clients call the Service on 80, it forwards to 3000 of the pods", "клієнти звертаються до Service на 80, він передає на 3000 подів"),
      ),
    ]),
  ],
};
