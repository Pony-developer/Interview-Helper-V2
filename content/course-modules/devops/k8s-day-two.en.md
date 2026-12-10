Installing a cluster is day one. **Day two** is everything after: upgrades, failures, growth and bills.

## Upgrading

Kubernetes releases about three versions a year, and each is supported for around fourteen months. So upgrades are routine work, not an event.

1. Read the changelog: **which APIs are being removed?** Tools: `pluto`, `kubent`.
2. First dev, then prod.
3. Control plane first, then nodes, **one minor version at a time** (1.33 → 1.34, not 1.36).
4. Nodes: cordon, drain, replace.

```bash
kubectl cordon node-3                                        # no new pods here
kubectl drain node-3 --ignore-daemonsets --delete-emptydir-data
#  … replace or update the node …
kubectl uncordon node-3
```

`drain` respects PodDisruptionBudgets. Hence the classic: an upgrade hangs forever because a PDB says `minAvailable: 1` for an application with one replica.

## Sharing a cluster

| Tool | Limits |
| --- | --- |
| **ResourceQuota** | the total a namespace may use |
| **LimitRange** | defaults and boundaries for one container |
| **PriorityClass** | who gets evicted first when there's no room |

```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: team-a
  namespace: team-a
spec:
  hard:
    requests.cpu: "10"
    requests.memory: 20Gi
    pods: "50"
```

Namespaces are a soft wall. For truly hostile neighbours use separate clusters (or virtual ones, vcluster).

## Backups

With GitOps the manifests are in Git, but **data** isn't:

- **etcd snapshots**, if you run the control plane yourself;
- **Velero**: resources plus disk snapshots;
- the database's **own** backups: a disk snapshot of a running database isn't always consistent.

## Operators

An **operator** is a program in the cluster that knows how to run one complicated thing. It adds its own kind of resource (a **CRD**) and a controller that looks after it:

```yaml
apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: shop-db
spec:
  instances: 3
  storage: { size: 20Gi }
```

From these lines CloudNativePG builds replication, failover and backups. Well-known operators: cert-manager, Prometheus Operator, Argo CD, External Secrets.

## The bill

Nodes are paid for by *requested* resources, not used. Typically a cluster uses 20–30 % of what it has reserved.

1. Compare requests with the actual use (`kubectl top`, Goldilocks, VPA in recommendation mode).
2. Autoscale nodes (Karpenter), use spot machines for what can be interrupted.
3. Switch off dev environments at night.
4. Show each team its cost (OpenCost).

## Signs that a cluster is in poor health

- Pods without requests and limits.
- Single replicas of important services, no PDB.
- Images with `latest`.
- Everybody is `cluster-admin`.
- The version is out of support.
- Nobody has ever tried restoring from a backup.
