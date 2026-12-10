Usually a pipeline **pushes** changes into the cluster with `kubectl apply`. **GitOps** turns this around: an agent inside the cluster watches a Git repository and **pulls** the changes itself.

```text
 Push:    developer → Git → CI ──kubectl apply──► cluster
 GitOps:  developer → Git ◄──watches── agent inside the cluster (Argo CD, Flux)
```

## Four principles

1. **Declarative**: the whole system is described, not scripted.
2. **Versioned**: the description lives in Git, the only source of truth.
3. **Pulled automatically** by an agent.
4. **Continuously reconciled**: a manual change in the cluster (**drift**) is noticed and undone.

## What you gain

- **Audit for free**: who changed production, when and why is in `git log`.
- **Rollback = `git revert`.**
- **Security**: CI doesn't need the keys to the cluster.
- **Disaster recovery**: a new cluster + one repository = everything is back.

## Argo CD

```yaml
apiVersion: argoproj.io/v1alpha1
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
      prune: true       # delete what was removed from Git
      selfHeal: true    # undo manual changes
```

Two states you'll see in its interface: **Sync status** (does the cluster match Git?) and **Health** (does the application work?).

## Two repositories

Usually the application's **code** and its **manifests** are kept apart:

1. A merge to `shop` runs CI: tests, image `shop-api:3f2a9c1`.
2. CI commits the new tag to `shop-deploy`, or opens a pull request there.
3. Argo CD notices the commit and updates the cluster.

Otherwise every version bump would start the code pipeline again, and people who may edit the code would automatically be able to change production.

## What about secrets?

Everything is in Git, but secrets mustn't be. Choices: **Sealed Secrets** or **SOPS** (encrypted in Git) or **External Secrets** (Git holds only a reference to Vault or a cloud store).
