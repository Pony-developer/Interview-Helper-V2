## Images in a registry

A cluster doesn't build your code: it pulls ready images. GitHub's registry, **GHCR**, is the natural choice when the code lives on GitHub:

```bash
docker build -t ghcr.io/acme/backend:1.3.0 ./backend
echo $GITHUB_TOKEN | docker login ghcr.io -u acme --password-stdin
docker push ghcr.io/acme/backend:1.3.0
```

In practice the CI pipeline does this on every merge (the CI/CD modules). Two rules:

- **Tag with a version or a commit SHA, never deploy `latest`.** With `latest` you can't tell what's running, and a restart may silently pull something new.
- Build for the servers' architecture: an image built on an ARM MacBook won't run on an x86 VPS unless you build for `linux/amd64` (`docker buildx build --platform linux/amd64`).

## A private image needs credentials

If the package is private, nodes need a login. Store it as a special Secret and reference it in the pod spec:

```bash
kubectl create secret docker-registry ghcr-pull -n shop \
  --docker-server=ghcr.io --docker-username=acme --docker-password=$READ_PACKAGES_TOKEN
```

```yaml
spec:
  imagePullSecrets:
    - name: ghcr-pull
```

Without it the pod hangs in `ImagePullBackOff`; `kubectl describe pod` says why. Use a token that can only **read** packages.

## Frontend and backend

Each part gets a Deployment and a Service. Inside the cluster the frontend's server reaches the backend by the Service name, `http://backend` (from another namespace `http://backend.shop`), never by a pod IP: pods are replaced, the Service stays.

A **readiness probe** keeps traffic away from a pod that has started but isn't ready yet, which matters during every update:

```yaml
readinessProbe:
  httpGet: { path: /health, port: 3000 }
  periodSeconds: 5
```

## Where configuration comes from

| Kind of setting | Where | Example |
| --- | --- | --- |
| Part of the build | the image | compiled assets |
| Differs per environment | a ConfigMap | `CORS_ORIGIN`, feature flags |
| Secret | a Secret (filled from a vault) | database password, API keys |

Watch out for frontends: a single-page app's `VITE_…` or `NEXT_PUBLIC_…` variables are **baked into the JavaScript at build time**. Changing them in the cluster changes nothing until you rebuild the image. Settings the browser needs at run time are usually served by the backend instead.

```yaml
envFrom:
  - configMapRef: { name: backend-config }
  - secretRef: { name: backend-secrets }
```

## Changing configuration needs a restart

Environment variables are read **when a container starts**. Edit the ConfigMap and the running pods still see the old values:

```bash
kubectl apply -f backend.yaml
kubectl rollout restart deployment/backend -n shop
kubectl rollout status deployment/backend -n shop
```

The restart is rolling: new pods start, pass their readiness probe, and only then old ones go. Tools like Helm or Kustomize trigger this automatically by putting a hash of the config into the pod template.

## Secrets are not encrypted

A Secret's values are only **base64-encoded**; anyone who can read Secrets in the namespace sees them. So: limit access with RBAC, turn on encryption at rest, and keep the real values out of Git: create them in the cluster, or use Sealed Secrets, SOPS or an External Secrets operator. In the practice the password is a placeholder for exactly this reason.
