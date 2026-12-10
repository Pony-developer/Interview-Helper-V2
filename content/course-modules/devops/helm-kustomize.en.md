Ten services in three environments make hundreds of nearly identical YAML files. Two tools get rid of the copies.

## Helm: the package manager

A **chart** is a package of templates plus default values. An installed chart is a **release**.

```text
shop/
  Chart.yaml            name and version
  values.yaml           default values
  templates/
    deployment.yaml     YAML with placeholders
```

```yaml
# templates/deployment.yaml
spec:
  replicas: {{ .Values.replicas }}
  template:
    spec:
      containers:
        - name: api
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
```

```bash
helm upgrade --install shop ./shop -n prod \
  -f values-prod.yaml --set image.tag=1.5.0 --atomic
helm history shop -n prod
helm rollback shop 3 -n prod
helm template ./shop -f values-prod.yaml     # only show the YAML
```

- `upgrade --install` installs or updates: one command for CI.
- `--atomic` rolls back automatically if the update fails.

Ready-made software is installed the same way: `helm install prometheus prometheus-community/prometheus`.

## Kustomize: no templates, only patches

Built into kubectl (`kubectl apply -k`). There is a **base** with ordinary YAML, and an **overlay** for each environment changes it.

```yaml
# overlays/prod/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: prod
resources:
  - ../../base
images:
  - name: ghcr.io/acme/shop-api
    newTag: 1.5.0
replicas:
  - name: shop-api
    count: 5
configMapGenerator:
  - name: shop-config
    literals:
      - LOG_LEVEL=warn
```

`configMapGenerator` adds a hash of the content to the name (`shop-config-7f9k2`), so a changed config restarts the pods by itself.

## Which to choose?

| | Helm | Kustomize |
| --- | --- | --- |
| Approach | templates with variables | patches on plain YAML |
| Strong at | packaging software for others | your own apps in several environments |
| Rollback | `helm rollback` | through Git |
| Weak at | templates get unreadable | no logic, no packages |

Many teams use both: Helm for third-party software, Kustomize for their own.
