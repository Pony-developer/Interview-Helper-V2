import { gitPractice } from "../git-modules/shared";
import type { ModuleDef } from "../types";
import { configPractice, L, lecture, q, quiz } from "./shared";

export const k8sPlatformModule: ModuleDef = {
  slug: "kubernetes-platform",
  title: L("Kubernetes: security, Helm and GitOps", "Kubernetes: безпека, Helm і GitOps"),
  slides: [
    lecture("k8s-security", L("RBAC, network policies and safe pods", "RBAC, мережеві політики та безпечні поди")),
    configPractice({
      slug: "k8s-networkpolicy",
      title: L("Practice: A firewall between pods", "Практика: фаєрвол між подами"),
      file: "network-policy.yaml",
      format: "yaml",
      starter: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-all
  namespace: shop
spec:
`,
      solution: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-all
  namespace: shop
spec:
  podSelector: {}
  policyTypes:
    - Ingress
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-from-web
  namespace: shop
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: web
      ports:
        - protocol: TCP
          port: 3000
`,
      checks: [
        ["namespace", "Two policies, `deny-all` and `api-from-web`, in the namespace `shop`", "Дві політики, `deny-all` і `api-from-web`, у просторі `shop`", { doc: "NetworkPolicy/deny-all", path: "metadata.namespace", eq: "shop" }, { doc: "NetworkPolicy/api-from-web", path: "metadata.namespace", eq: "shop" }, { doc: "NetworkPolicy/deny-all", path: "apiVersion", eq: "networking.k8s.io/v1" }, { doc: "NetworkPolicy/api-from-web", path: "apiVersion", eq: "networking.k8s.io/v1" }],
        ["deny", "`deny-all` selects every pod and allows no incoming traffic", "`deny-all` обирає всі поди й не дозволяє вхідного трафіку", { doc: "NetworkPolicy/deny-all", path: "spec.podSelector", re: "^\\{(\"matchLabels\":\\{\\})?\\}$" }, { doc: "NetworkPolicy/deny-all", path: "spec.policyTypes.*", eq: "Ingress" }, { doc: "NetworkPolicy/deny-all", path: "spec.ingress.*", exists: false }],
        ["target", "`api-from-web` applies to pods `app: api`", "`api-from-web` стосується подів `app: api`", { doc: "NetworkPolicy/api-from-web", path: "spec.podSelector.matchLabels.app", eq: "api" }],
        ["from", "Traffic is allowed only from pods `app: web`", "Трафік дозволено лише від подів `app: web`", { doc: "NetworkPolicy/api-from-web", path: "spec.ingress.from.podSelector.matchLabels.app", every: "^web$" }, { doc: "NetworkPolicy/api-from-web", path: "spec.ingress.from.ipBlock", exists: false }],
        ["port", "Only on port `3000`", "Лише на порт `3000`", { doc: "NetworkPolicy/api-from-web", path: "spec.ingress[0].from[0].podSelector" }, { doc: "NetworkPolicy/api-from-web", path: "spec.ingress.ports.port", every: "^3000$" }],
      ],
    }),
    lecture("helm-kustomize", L("Helm and Kustomize", "Helm і Kustomize")),
    configPractice({
      slug: "kustomize-prod",
      title: L("Practice: A production overlay", "Практика: overlay для продакшну"),
      file: "overlays/prod/kustomization.yaml",
      format: "yaml",
      starter: `apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
`,
      solution: `apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: prod
resources:
  - ../../base
images:
  - name: ghcr.io/acme/shop-api
    newTag: 1.5.0
replicas:
  - name: shop-api
    count: 5
configMapGenerator:
  - name: shop-config
    literals:
      - LOG_LEVEL=warn
`,
      checks: [
        ["base", "A `Kustomization` on top of `../../base`", "`Kustomization` поверх `../../base`", { doc: "Kustomization", path: "apiVersion", re: "^kustomize\\.config\\.k8s\\.io/" }, { doc: "Kustomization", path: "resources.*", re: "^\\.\\./\\.\\./base/?$" }],
        ["namespace", "The namespace is `prod`", "Простір імен — `prod`", { path: "namespace", eq: "prod" }],
        ["image", "`ghcr.io/acme/shop-api` gets the tag `1.5.0`", "`ghcr.io/acme/shop-api` отримує тег `1.5.0`", { path: "images[name=ghcr.io/acme/shop-api].newTag", eq: "1.5.0" }],
        ["replicas", "`shop-api` has 5 replicas", "`shop-api` має 5 реплік", { path: "replicas[name=shop-api].count", eq: 5 }],
        ["config", "The generated `shop-config` has `LOG_LEVEL=warn`", "Згенерований `shop-config` має `LOG_LEVEL=warn`", { path: "configMapGenerator[name=shop-config].literals.*", eq: "LOG_LEVEL=warn" }],
      ],
    }),
    lecture("gitops", L("GitOps and Argo CD", "GitOps і Argo CD")),
    configPractice({
      slug: "argocd-app",
      title: L("Practice: An Argo CD application", "Практика: застосунок в Argo CD"),
      file: "application.yaml",
      format: "yaml",
      starter: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: shop
spec:
`,
      solution: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: shop
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/acme/shop-deploy.git
    targetRevision: main
    path: overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: shop
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
`,
      checks: [
        ["app", "Application `shop` in `argocd`, project `default`", "Application `shop` у `argocd`, проєкт `default`", { doc: "Application/shop", path: "metadata.namespace", eq: "argocd" }, { doc: "Application/shop", path: "spec.project", eq: "default" }],
        ["source", "Source: the repository, branch `main`, folder `overlays/prod`", "Джерело: репозиторій, гілка `main`, тека `overlays/prod`", { path: "spec.source.repoURL", re: "^https://github\\.com/acme/shop-deploy(\\.git)?$" }, { path: "spec.source.targetRevision", eq: "main" }, { path: "spec.source.path", re: "^(\\./)?overlays/prod/?$" }],
        ["destination", "Destination: this cluster, namespace `shop`", "Призначення: цей кластер, простір `shop`", { path: "spec.destination.server", eq: "https://kubernetes.default.svc" }, { path: "spec.destination.namespace", eq: "shop" }],
        ["prune", "Resources removed from Git are deleted", "Ресурси, що зникли з Git, видаляються", { path: "spec.syncPolicy.automated.prune", eq: true }],
        ["heal", "Manual changes are undone", "Ручні зміни скасовуються", { path: "spec.syncPolicy.automated.selfHeal", eq: true }],
        ["create-ns", "The namespace is created automatically", "Простір імен створюється автоматично", { path: "spec.syncPolicy.syncOptions.*", eq: "CreateNamespace=true" }],
      ],
    }),
    gitPractice({
      slug: "gitops-rollback",
      title: L("Practice: Roll production back with Git", "Практика: відкотити продакшн через Git"),
      setup: `git init
echo "1.4.2" > version.txt
echo "3" > replicas.txt
git add . && git commit -m "Deploy shop-api 1.4.2"
git remote add origin https://git.example.com/acme/shop-deploy.git
git push -u origin main
echo "1.5.0" > version.txt
git add . && git commit -m "Deploy shop-api 1.5.0"
echo "5" > replicas.txt
git add . && git commit -m "Scale shop-api to 5 replicas"
git push
`,
      solution: `git log --oneline
git revert --no-edit HEAD~1
git push
`,
      expectedOutput: "HEAD: main\nbranches:\n  main -> #4 (tracks origin/main)\nremote origin:\n  main -> #4\n  origin/main -> #4\ncommits:\n  #4 \"Revert \\\"Deploy shop-api 1.5.0\\\"\\n\\nThis reverts commit 701cae45a2b358a06dcdbb884afe5f791b811dee.\"  <- #3  [~version.txt]\n  #3 \"Scale shop-api to 5 replicas\"  <- #2  [~replicas.txt]\n  #2 \"Deploy shop-api 1.5.0\"  <- #1  [~version.txt]\n  #1 \"Deploy shop-api 1.4.2\"  [+replicas.txt +version.txt]\nworking tree: clean\nfiles at HEAD:\n  replicas.txt = \"5\\n\"\n  version.txt = \"1.4.2\\n\"",
    }),
    quiz("k8s-platform-quiz", L("Quiz: Kubernetes security, Helm and GitOps", "Тест: безпека Kubernetes, Helm і GitOps"), [
      q(
        "default-network",
        L("No NetworkPolicy exists in a cluster. Which pods may talk to each other?", "У кластері немає жодної NetworkPolicy. Які поди можуть спілкуватися?"),
        [
          L("Only pods of one Deployment", "Лише поди одного Deployment"),
          L("Only pods of one namespace", "Лише поди одного простору імен"),
          L("All of them", "Усі"),
          L("None", "Жодні"),
        ],
        "c",
      ),
      q(
        "rolebinding",
        L("What does a RoleBinding do?", "Що робить RoleBinding?"),
        [
          L("Grants a Role to someone", "Надає комусь Role"),
          L("Lists permissions", "Перелічує дозволи"),
          L("Connects a Service to pods", "З'єднує Service із подами"),
          L("Forbids an action", "Забороняє дію"),
        ],
        "a",
        L("Grants the permissions of a Role to a user, group or service account", "Надає дозволи з Role користувачу, групі чи сервісному акаунту"),
      ),
      q(
        "egress-dns",
        L("After a strict egress NetworkPolicy, the app can't find any host by name. What was forgotten?", "Після суворої NetworkPolicy на вихідний трафік застосунок не знаходить хости за іменами. Що забули?"),
        [
          L("A ServiceAccount", "ServiceAccount"),
          L("To allow DNS on port 53", "Дозволити DNS на порту 53"),
          L("An Ingress rule for port 443", "Правило Ingress для порту 443"),
          L("The readiness probe", "Readiness-пробу"),
        ],
        "b",
      ),
      q(
        "helm-atomic",
        L("What does `helm upgrade --install --atomic` do?", "Що робить `helm upgrade --install --atomic`?"),
        [
          L("Rolls back if it fails", "Відкочує в разі збою"),
          L("Deletes the release first", "Спершу видаляє реліз"),
          L("Updates all charts of the cluster", "Оновлює всі charts кластера"),
          L("Only prints the YAML", "Лише виводить YAML"),
        ],
        "a",
        L("Installs or updates the release and rolls back if it fails", "Встановлює або оновлює реліз і відкочує його в разі невдачі"),
      ),
      q(
        "kustomize",
        L("How does Kustomize differ from Helm?", "Чим Kustomize відрізняється від Helm?"),
        [
          L("It works only in the cloud", "Він працює лише у хмарі"),
          L("It needs a server in the cluster", "Йому потрібен сервер у кластері"),
          L("It supports only Deployments", "Він підтримує лише Deployment"),
          L("It patches plain YAML", "Накладає зміни на звичайний YAML"),
        ],
        "d",
        L("It patches plain YAML instead of filling templates", "Він накладає латки на звичайний YAML, а не заповнює шаблони"),
      ),
      q(
        "gitops-pull",
        L("What are the benefits of GitOps with an agent in the cluster?", "Які переваги GitOps з агентом у кластері?"),
        [
          L("CI doesn't need credentials for the cluster", "CI не потрібен доступ до кластера"),
          L("Manual drift is detected and fixed", "Ручні відхилення помічаються й виправляються"),
          L("Tests are no longer needed", "Тести більше не потрібні"),
          L("Every production change is in the Git history", "Кожна зміна продакшну є в історії Git"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "manual-edit",
        L("Argo CD has `selfHeal: true`. An engineer runs `kubectl scale --replicas=10`, Git says 3. What happens?", "В Argo CD увімкнено `selfHeal: true`. Інженер виконує `kubectl scale --replicas=10`, у Git — 3. Що станеться?"),
        [
          L("10 replicas stay until the next commit", "10 реплік лишаться до наступного коміту"),
          L("Argo CD changes Git to 10", "Argo CD змінить Git на 10"),
          L("Argo CD returns it to 3", "Argo CD поверне 3"),
          L("The application is deleted", "Застосунок видалиться"),
        ],
        "c",
      ),
    ]),
  ],
};
