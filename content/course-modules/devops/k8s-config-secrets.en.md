The same image must work in test and in production, so settings come from outside. Kubernetes has two objects for that: **ConfigMap** for ordinary settings and **Secret** for sensitive ones.

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: shop-config
data:
  LOG_LEVEL: info
  FEATURE_CART: "true"      # values are strings: quote true and numbers
---
apiVersion: v1
kind: Secret
metadata:
  name: shop-secrets
type: Opaque
stringData:                 # plain text; stored as base64
  DB_PASSWORD: change-me
```

## Two ways into a container

**As environment variables:**

```yaml
containers:
  - name: api
    envFrom:
      - configMapRef:
          name: shop-config       # every key becomes a variable
    env:
      - name: DB_PASSWORD
        valueFrom:
          secretKeyRef:
            name: shop-secrets
            key: DB_PASSWORD
```

**As files:**

```yaml
spec:
  containers:
    - name: shop
      image: shop:1.4.2
      volumeMounts:
        - name: config
          mountPath: /etc/shop
          readOnly: true
  volumes:
    - name: config
      configMap:
        name: shop-config
```

| | Variables | Files |
| --- | --- | --- |
| Updated while running | no, a restart is needed | yes, within about a minute |
| Good for | a few simple values | whole config files, certificates |
| Risk for secrets | leak into logs and crash dumps | lower |

So if you edit a ConfigMap used through variables, also run `kubectl rollout restart`. Helm and Kustomize solve it by putting a hash of the config into the pod template or its name.

## A Secret is not encrypted

Base64 is an encoding, not encryption: anyone can decode it.

```bash
kubectl get secret shop-secrets -o jsonpath='{.data.DB_PASSWORD}' | base64 -d
```

Protect secrets for real:

1. **RBAC**: few people and service accounts may read Secrets.
2. **Encryption at rest** for etcd.
3. **Never commit a Secret to Git.** Use Sealed Secrets or SOPS (encrypted in Git), or the External Secrets Operator, which copies values from Vault, AWS Secrets Manager or Azure Key Vault.
