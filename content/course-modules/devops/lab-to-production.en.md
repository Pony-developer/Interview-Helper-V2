You now have a real cluster: two nodes, your app on its own domain, HTTPS that renews itself, pods that come back when they die. It's a great lab and a fair start for a small project. Here is what separates it from production, roughly in the order teams add it.

## 1. Git is the source of truth

The manifests already live in Git; now stop applying them by hand. **Argo CD** (or Flux) watches the repository and syncs the cluster to it, shows drift, and lets you roll back with `git revert`. The CI pipeline only builds images and changes the tag in Git. See the module on Helm and GitOps.

## 2. The path from commit to cluster

```text
commit → tests → docker build → push ghcr.io/…:<sha> → update the tag in Git → Argo CD syncs → rollout
```

No one runs `kubectl apply` against production from a laptop.

## 3. Lock down the servers

- A firewall: only 80 and 443 open to the world; 6443 only from your office or VPN; node-to-node ports only between nodes.
- SSH by key only, no root login, automatic security updates.
- Store the kubeconfig and the join token like passwords.

## 4. Resources and health

- **Requests and limits** on every container, so one pod can't eat a node and the scheduler knows where things fit.
- Readiness *and* liveness probes, tuned to how the app really starts.
- **PodDisruptionBudgets** and several replicas spread across nodes, so maintenance doesn't take the site down.
- Rolling updates are the default; for risky changes, **blue-green** or **canary** releases.

## 5. See what's happening

**Prometheus** for metrics, **Grafana** for dashboards, **Alertmanager** to wake someone up, and a log stack (Loki, or a managed service). Without them, the first sign of trouble is a user complaint.

## 6. Survive failures

- The cluster's state: one master with the default database is a single point of failure. k3s can run **three servers with embedded etcd**, which survive losing one, and take **etcd snapshots** (`k3s etcd-snapshot save`) on a schedule.
- Data: databases are usually better outside the cluster (a managed service) or with proper backups and tested restores.
- An entry point that survives a node: a load balancer in front of the nodes, or a floating IP.

## 7. Or let someone else run it

A **managed cluster** (EKS on AWS, AKS on Azure, GKE on Google Cloud) runs the control plane, its upgrades and backups for you. You still write the same manifests, and everything from this module applies; you just stop owning the masters. For most companies that's the default.

## What to learn next

Each point above has its own module in this course: CI/CD and GitHub Actions, Helm and GitOps, observability, security, SRE, and the cloud. The cluster you built is the place to try them.
