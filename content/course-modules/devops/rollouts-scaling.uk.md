## Поступове оновлення

Коли ви змінюєте образ, Deployment замінює поди **поступово**: запускає новий, чекає його готовності, зупиняє старий — і знову. Користувачі нічого не помічають, якщо readiness-проба чесна.

```yaml
spec:
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1           # зайві поди під час оновлення
      maxUnavailable: 0     # готових ніколи не менше, ніж replicas
  minReadySeconds: 10       # скільки має пробути готовим
```

```bash
kubectl set image deploy/shop-api api=ghcr.io/acme/shop-api:1.5.0
kubectl rollout status deploy/shop-api     # чекає; помилка, якщо застрягло
kubectl rollout undo deploy/shop-api       # повернути попередню версію
kubectl rollout history deploy/shop-api
```

Якщо нові поди так і не стають готовими, оновлення **зупиняється саме**, а старі працюють далі.

Інша стратегія, `Recreate`, зупиняє все і лише потім запускає нову версію. Є простій, зате дві версії ніколи не працюють разом.

Під час поступового оновлення **стара й нова версії працюють одночасно**, тож API і схема бази мають підходити обом.

## Масштабування за навантаженням: HPA

**HorizontalPodAutoscaler** змінює кількість подів:

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: shop-api
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: shop-api
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

Відсоток рахується від **request** для CPU, тож без requests HPA не працює. Йому також потрібен `metrics-server`. Формула:

```text
бажано = ceil(поточно × поточна метрика / ціль)
4 поди на 90 % із ціллю 70 %  →  ceil(4 × 90 / 70) = 6
```

Три види масштабування, які легко сплутати:

| | Що змінює |
| --- | --- |
| **HPA** | кількість подів |
| **VPA** | requests кожного пода |
| **Cluster Autoscaler / Karpenter** | кількість вузлів |

KEDA масштабує за подіями, наприклад за довжиною черги, і вміє опускатися до нуля.

## Де працюватимуть поди

- **nodeSelector / nodeAffinity**: «лише вузли з GPU».
- **taints і tolerations**: вузол каже «не заходь», якщо под не має дозволу.
- **podAntiAffinity / topologySpreadConstraints**: розподілити репліки по вузлах і зонах, щоб один збій не забрав усі.

## PodDisruptionBudget

Коли вузли звільняють для обслуговування, PDB каже, скільки подів має лишитися:

```yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: shop-api
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: shop-api
```
