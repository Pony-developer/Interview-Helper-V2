Pods come and go with new IP addresses. A **Service** gives a group of pods one stable name and address and spreads requests among them.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: shop-api
spec:
  selector:
    app: shop-api        # send traffic to pods with this label
  ports:
    - port: 80           # the Service's port
      targetPort: 3000   # the container's port
```

Any pod in the namespace now opens `http://shop-api`. From another namespace: `http://shop-api.prod` or in full `shop-api.prod.svc.cluster.local`.

Only pods that are **ready** (pass their readiness probe) receive traffic.

## Types of Service

| Type | Reachable from | Use |
| --- | --- | --- |
| **ClusterIP** (default) | inside the cluster | almost everything |
| **NodePort** | `nodeIP:30000-32767` | tests, on-premises |
| **LoadBalancer** | the internet, through the cloud's balancer | a public entry point |
| **ExternalName** | — | a DNS alias for an outside host |
| Headless (`clusterIP: None`) | inside | the address of each pod, for StatefulSets |

Every `LoadBalancer` costs money, so twenty sites don't get twenty of them. They share one entrance: an Ingress.

## Ingress: one entrance for HTTP

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
spec:
  ingressClassName: nginx
  tls:
    - hosts: [shop.example.com]
      secretName: shop-tls
  rules:
    - host: shop.example.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: shop-api
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: shop-web
                port:
                  number: 80
```

An Ingress is only a set of rules. To do anything it needs an **ingress controller** running in the cluster (nginx, Traefik, a cloud one). TLS certificates are usually issued automatically by **cert-manager** from Let's Encrypt.

The newer **Gateway API** is gradually replacing Ingress: it separates the infrastructure team's part (`Gateway`) from the application's part (`HTTPRoute`).

## The path of a request

```text
user ─► DNS ─► cloud load balancer ─► ingress controller ─► Service ─► ready Pod
```

## "The Service doesn't work"

```bash
kubectl get endpointslices -l kubernetes.io/service-name=shop-api
```

If there are no addresses: the `selector` doesn't match the pods' labels, or no pod is ready. If there are, check `targetPort` and that the app listens on `0.0.0.0`.
