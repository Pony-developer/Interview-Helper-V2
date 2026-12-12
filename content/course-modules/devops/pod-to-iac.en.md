## A pod by hand

The quickest way to see Kubernetes work is one imperative command:

```bash
kubectl create namespace shop
kubectl run hello --image=nginx:1.27 -n shop
kubectl get pods -n shop -o wide     # which node did it land on?
kubectl logs hello -n shop
kubectl delete pod hello -n shop
kubectl get pods -n shop             # gone for good
```

It works, and it teaches the vocabulary. But a bare pod has no owner: delete it, lose the node, and it's gone. And nobody knows what was typed: there is no record, no review, no way to recreate it.

## Why clusters aren't changed by hand

**Infrastructure as code**: the desired state is written in files, kept in Git, reviewed like code and applied by a tool.

| By hand | As code |
| --- | --- |
| "What's running?" → ask around | read the repository |
| A new environment: repeat 40 commands | `kubectl apply -f k8s/` |
| A mistake: guess what changed | `git log`, `git revert` |
| Review: impossible | a pull request |

Kubernetes is built for this: you **declare** what you want, and controllers keep making reality match it. `kubectl apply` is idempotent: run it again and nothing happens unless the file changed. `kubectl diff -f k8s/` shows what would change before you apply.

Imperative commands still have their place: looking around (`get`, `describe`, `logs`), emergencies, and generating a draft: `kubectl create deployment web --image=nginx --dry-run=client -o yaml > web.yaml`.

## Deployment and ReplicaSet: self-healing

A **Deployment** says "keep N copies of this pod running". It creates a **ReplicaSet**, which counts pods by their labels and replaces missing ones.

```bash
kubectl apply -f frontend.yaml
kubectl get deploy,rs,pods -n shop
kubectl delete pod -n shop -l app=frontend --wait=false
kubectl get pods -n shop -w        # new pods appear at once
```

Stop the worker, and within a few minutes its pods are recreated on the master. That is the main promise of Kubernetes, and it only holds for pods that have an owner.

## YAML in five rules

1. Indentation is structure. Spaces only, never tabs; two spaces per level.
2. `key: value` is a map, `- item` is a list item.
3. Quote strings that look like something else: `"3000"`, `"yes"`, `"1.10"`, `"on"`. Environment variables in a ConfigMap must be strings.
4. `---` separates several objects in one file.
5. Validate before applying: `kubectl apply --dry-run=server -f file.yaml` asks the cluster whether it would accept it.

## Folder layout

A common start:

```text
k8s/
  namespace.yaml
  frontend.yaml      # Deployment + Service
  backend.yaml       # ConfigMap + Secret (from a vault, see later) + Deployment + Service
  ingress.yaml       # Ingress + ClusterIssuer
```

Later Kustomize or Helm adds per-environment differences, and Argo CD applies the folder for you whenever Git changes (the module on Helm and GitOps).
