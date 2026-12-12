## The master: one command

On the first server, as root:

```bash
curl -sfL https://get.k3s.io | sh -
sudo k3s kubectl get nodes
# NAME        STATUS   ROLES                  AGE   VERSION
# k8s-master  Ready    control-plane,master   1m    v1.31.x+k3s1
```

The script installs the `k3s` binary and starts it as a systemd service (`systemctl status k3s`). The node is named after the server's hostname, and its role is **control plane**: it runs the API server, the scheduler and the cluster's database. In k3s it also runs ordinary pods, which is fine for a lab.

Piping a script from the internet into `sh` is convenient but means trusting that site. In production pin a version (`INSTALL_K3S_VERSION=…`) and keep the install in an automated, reviewed script, as in the practice.

## What is already running

```bash
sudo k3s kubectl get pods -A
```

| Namespace | Pod | Role |
| --- | --- | --- |
| `kube-system` | `coredns` | DNS names for Services |
| `kube-system` | `traefik` | the ingress controller: receives web traffic |
| `kube-system` | `svclb-traefik` | exposes Traefik on ports 80 and 443 of the node |
| `kube-system` | `metrics-server` | CPU and memory figures for `kubectl top` |
| `kube-system` | `local-path-provisioner` | volumes on the node's disk |

A **namespace** is a folder for objects. The system lives in `kube-system`; your apps get their own, for example `shop`, so that names don't clash and access can be limited per namespace.

## kubectl from your laptop

Logging into the server for every command is slow and risky. Everything needed to talk to the cluster is in one file on the master, `/etc/rancher/k3s/k3s.yaml`: the API address, the cluster's certificate and an admin key. Copy it, fix the address, and protect it:

```bash
scp root@203.0.113.10:/etc/rancher/k3s/k3s.yaml ~/.kube/lab.yaml
sed -i 's/127.0.0.1/203.0.113.10/' ~/.kube/lab.yaml   # it was written for local use
chmod 600 ~/.kube/lab.yaml
export KUBECONFIG=~/.kube/lab.yaml
kubectl get nodes
```

This file is a full admin login: whoever has it owns the cluster. Never commit it or send it in chat.

A kubeconfig can hold many clusters. A **context** joins a cluster, a user and a default namespace; `kubectl config get-contexts` lists them and `kubectl config use-context lab` switches. Rename the k3s defaults (`default`) to something meaningful before you add a second cluster, otherwise they overwrite each other.

## The worker: join with a token

A new node proves it may join the cluster with a secret token kept on the master:

```bash
# on the master
cat /var/lib/rancher/k3s/server/node-token
# on the worker
curl -sfL https://get.k3s.io | K3S_URL=https://203.0.113.10:6443 K3S_TOKEN=<token> sh -
```

With `K3S_URL` set, the script installs the **agent** instead of a server. A minute later:

```bash
kubectl get nodes -o wide
# k8s-master   Ready   control-plane,master
# k8s-worker   Ready   <none>
```

If the worker doesn't appear: check that port 6443 of the master is reachable from it (`nc -zv 203.0.113.10 6443`), that the token was copied whole, and the agent's log (`journalctl -u k3s-agent -f`).

The scheduler now places pods on both nodes. Pods on different nodes still talk to each other directly: k3s builds an overlay network (flannel) between the nodes, which is why `8472/udp` must be open between them.
