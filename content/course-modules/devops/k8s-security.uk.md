Щойно створений кластер довіряє всім усередині: будь-який под може говорити з будь-яким іншим, а контейнери можуть працювати під root. Ці двері зачиняють три інструменти.

## RBAC: хто що може

| Об'єкт | Значення |
| --- | --- |
| **Role** | перелік дозволів в одному просторі імен |
| **ClusterRole** | те саме для всього кластера |
| **RoleBinding** | дає Role користувачу, групі чи сервісному акаунту |
| **ServiceAccount** | «особа» пода |

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deployer
  namespace: shop
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "patch"]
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
```

Дозволи лише додаються; «заборонити» не можна. Принцип — **найменші привілеї**: жодного `cluster-admin` для CI.

```bash
kubectl auth can-i delete pods --as=system:serviceaccount:shop:ci -n shop
```

## NetworkPolicy: фаєрвол між подами

Щойно політика обирає под, усе, чого в ній немає, заборонено. Звичний рецепт: **заборонити все, потім відкрити потрібне**.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-all
spec:
  podSelector: {}            # усі поди простору імен
  policyTypes: [Ingress]     # правил немає, тож вхідного трафіку теж
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-from-web
spec:
  podSelector:
    matchLabels: { app: api }
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: { app: web }
      ports:
        - port: 3000
```

Політики працюють лише тоді, коли їх підтримує мережевий плагін (CNI): Calico та Cilium підтримують. Обмежуючи **вихідний** трафік, не забудьте дозволити DNS (порт 53), інакше жодне ім'я не знайдеться.

## securityContext: замкнений контейнер

```yaml
securityContext:
  runAsNonRoot: true
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities:
    drop: ["ALL"]
```

**Pod Security Admission** вимагає цього для всього простору імен через мітку:

```bash
kubectl label ns shop pod-security.kubernetes.io/enforce=restricted
```

Рушії політик **Kyverno** та **OPA Gatekeeper** перевіряють ваші власні правила: «жодного `latest`», «кожен контейнер має ліміти».
