## Pod: the smallest unit

A **pod** is one or more containers that always run together on one node and share an IP address and volumes. Usually it is one container. A second one, a **sidecar**, helps the main one: ships logs or proxies traffic.

Pods are mortal. They get a new name and IP every time, so you almost never create a bare pod: if its node dies, nobody brings it back.

## Deployment: pods that come back

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: shop-api         # which pods are mine
  template:                 # the pod to create
    metadata:
      labels:
        app: shop-api       # must match the selector!
    spec:
      containers:
        - name: api
          image: ghcr.io/acme/shop-api:1.4.2
          ports:
            - containerPort: 3000
```

A chain of owners stands behind it:

```text
Deployment ──► ReplicaSet (version 1.4.2) ──► Pod, Pod, Pod
           └─► ReplicaSet (version 1.4.1, 0 pods, kept for rollback)
```

- The **ReplicaSet** keeps exactly N pods alive.
- The **Deployment** manages ReplicaSets: on an update it creates a new one and gradually moves pods over.

## Labels connect everything

A label is a `key: value` pair. Deployments find their pods by labels; so do Services. A mismatch between the labels and the selector is the most common beginner error.

```bash
kubectl get pods -l app=shop-api
```

## Other controllers

| Kind | For |
| --- | --- |
| **Deployment** | stateless applications: APIs, sites |
| **StatefulSet** | databases: stable names and own disk per pod |
| **DaemonSet** | one pod on every node: log collectors, monitoring |
| **Job / CronJob** | a task that finishes / runs on a schedule |

## Namespaces

A **namespace** is a folder for resources: `dev`, `staging`, `team-a`. Names must be unique only within it; quotas and permissions can be set per namespace. It isn't a security wall by itself: pods in different namespaces can talk unless a NetworkPolicy forbids it.

## Init containers

They run one after another **before** the main container and must succeed: wait for a database, run a migration, download files.
