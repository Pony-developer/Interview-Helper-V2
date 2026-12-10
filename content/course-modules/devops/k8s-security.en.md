A freshly created cluster trusts everybody inside it: any pod can talk to any other, and containers may run as root. Three tools close those doors.

## RBAC: who may do what

| Object | Meaning |
| --- | --- |
| **Role** | a list of permissions in one namespace |
| **ClusterRole** | the same for the whole cluster |
| **RoleBinding** | gives a Role to a user, group or service account |
| **ServiceAccount** | the identity of a pod |

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deployer
  namespace: shop
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: ci-deployer
  namespace: shop
subjects:
  - kind: ServiceAccount
    name: ci
    namespace: shop
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: deployer
```

Permissions are only ever added; there is no "deny". The principle is **least privilege**: no `cluster-admin` for CI.

```bash
kubectl auth can-i delete pods --as=system:serviceaccount:shop:ci -n shop
```

## NetworkPolicy: a firewall between pods

As soon as a policy selects a pod, everything it doesn't list is forbidden. The usual recipe: **deny everything, then open what is needed**.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-all
spec:
  podSelector: {}            # every pod of the namespace
  policyTypes: [Ingress]     # no rules, so no incoming traffic
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-from-web
spec:
  podSelector:
    matchLabels: { app: api }
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: { app: web }
      ports:
        - port: 3000
```

Policies work only if the network plugin (CNI) supports them: Calico and Cilium do. When you restrict **egress**, remember to allow DNS (port 53), otherwise nothing resolves.

## securityContext: a locked-down container

```yaml
securityContext:
  runAsNonRoot: true
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities:
    drop: ["ALL"]
```

**Pod Security Admission** enforces it for a whole namespace with a label:

```bash
kubectl label ns shop pod-security.kubernetes.io/enforce=restricted
```

Policy engines such as **Kyverno** and **OPA Gatekeeper** check your own rules: "no `latest`", "every container has limits".
