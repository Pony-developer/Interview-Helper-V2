## Rolling update

When you change the image, a Deployment replaces pods **gradually**: start a new one, wait until it is ready, stop an old one, repeat. Users notice nothing, provided the readiness probe is honest.

```yaml
spec:
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1           # extra pods during the update
      maxUnavailable: 0     # never fewer than `replicas` ready
  minReadySeconds: 10       # must stay ready this long
```

```bash
kubectl set image deploy/shop-api api=ghcr.io/acme/shop-api:1.5.0
kubectl rollout status deploy/shop-api     # waits; fails if it's stuck
kubectl rollout undo deploy/shop-api       # back to the previous version
kubectl rollout history deploy/shop-api
```

If new pods never become ready, the update **stops by itself** and the old ones keep working.

The other strategy, `Recreate`, stops everything and then starts the new version. There is downtime, but two versions never run together.

During a rolling update the **old and new versions work at the same time**, so APIs and the database schema must suit both.

## Scaling by load: HPA

The **HorizontalPodAutoscaler** changes the number of pods:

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

The percentage is counted from the CPU **request**, so without requests HPA doesn't work. It also needs `metrics-server`. The formula:

```text
desired = ceil(current × currentMetric / target)
4 pods at 90 % with a target of 70 %  →  ceil(4 × 90 / 70) = 6
```

Three kinds of scaling, easily confused:

| | Changes |
| --- | --- |
| **HPA** | the number of pods |
| **VPA** | the requests of each pod |
| **Cluster Autoscaler / Karpenter** | the number of nodes |

KEDA scales by events, such as queue length, and can go down to zero.

## Where pods go

- **nodeSelector / nodeAffinity**: "only nodes with a GPU".
- **taints and tolerations**: a node says "keep out" unless the pod has permission.
- **podAntiAffinity / topologySpreadConstraints**: spread replicas over nodes and zones, so one failure doesn't take all.

## PodDisruptionBudget

When nodes are drained for maintenance, a PDB says how many pods must remain:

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
