Docker runs containers on one machine. **Kubernetes** (K8s) runs them on many: it decides where each one goes, restarts what crashed, spreads traffic, scales and updates without downtime.

## The central idea: desired state

You don't tell Kubernetes *what to do*. You describe *what you want*:

> "I want three copies of `shop-api:1.4` running."

Controllers compare the wish with reality in an endless **reconciliation loop** and fix differences. A server died and only two copies remain? A third appears elsewhere. Nobody is woken up.

## Parts of a cluster

```text
        CONTROL PLANE (the brain)                  WORKER NODES (the muscles)
 ┌──────────────────────────────────┐       ┌───────────────────────────────┐
 │ kube-apiserver  ◄── kubectl      │◄─────►│ kubelet      starts pods      │
 │ etcd            the database     │       │ kube-proxy   routes services  │
 │ kube-scheduler  picks a node     │       │ containerd   runs containers  │
 │ controller-manager  the loops    │       │ [pod] [pod] [pod]             │
 └──────────────────────────────────┘       └───────────────────────────────┘
```

| Component | Role |
| --- | --- |
| **kube-apiserver** | the only entrance; everyone talks through it |
| **etcd** | key-value store with the whole state of the cluster; back it up! |
| **kube-scheduler** | picks a node for each new pod |
| **controller-manager** | runs the reconciliation loops |
| **kubelet** | agent on each node: starts pods and reports their health |
| **kube-proxy** | makes Services work on the node |
| **container runtime** | containerd or CRI-O |

## What happens on kubectl apply

1. `kubectl` sends the YAML to the **API server**, which checks permissions and validity and writes it to **etcd**.
2. The **Deployment controller** notices and creates a ReplicaSet, which creates Pods.
3. The **scheduler** sees pods without a node and assigns one to each.
4. The **kubelet** of that node pulls the image and starts the containers.

This walk-through is a favourite interview question.

## Anatomy of a manifest

```yaml
apiVersion: apps/v1        # API group and version
kind: Deployment           # what it is
metadata:                  # name, labels, namespace
  name: shop-api
spec:                      # the state you want
  replicas: 3
```

Kubernetes adds a `status` section: the state it sees.

## Managed or your own

Running a control plane yourself (`kubeadm`) is hard work. Most companies use a managed one: **EKS** (AWS), **AKS** (Azure), **GKE** (Google). To learn on a laptop: **minikube**, **kind** or Docker Desktop.

And the honest question: does a small application need Kubernetes at all? Often a managed container service (Cloud Run, Container Apps, ECS) or a single server with Compose is enough.
