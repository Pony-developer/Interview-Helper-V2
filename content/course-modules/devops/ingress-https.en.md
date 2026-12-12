## The ingress controller is already there

k3s ships **Traefik** as its ingress controller: a pod that listens on ports 80 and 443 of the node and forwards each request to a Service. Open `http://example.com` before you write any rules and you'll get `404 page not found`. That's good news: DNS works, the request reached the cluster, Traefik simply has no rule for this host yet. Other clusters use ingress-nginx, HAProxy or a cloud controller; the Ingress object is the same.

## Rules: by host and by path

One domain can serve both parts of the app:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
  namespace: shop
spec:
  ingressClassName: traefik
  rules:
    - host: example.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend: { service: { name: backend, port: { number: 80 } } }
          - path: /
            pathType: Prefix
            backend: { service: { name: frontend, port: { number: 80 } } }
```

The longest matching prefix wins, so `/api/orders` goes to the backend and everything else to the frontend. The other common layout gives the API its own host, `api.example.com`. Path routing keeps one origin, so the browser needs no CORS; separate hosts are easier to scale and cache independently.

`pathType: Prefix` matches whole path segments: `/api` matches `/api/users` but not `/apiary`.

## Load balancing and self-healing, live

Scale the frontend to three replicas and refresh the page with a header that prints the pod's name: requests rotate between pods. Delete a pod, or stop a node, and the site keeps answering while the Deployment replaces what was lost. The Service only sends traffic to pods whose readiness probe passes.

## HTTPS: Let's Encrypt and cert-manager

Browsers mark plain HTTP as "not secure", and many APIs refuse it. **Let's Encrypt** issues free certificates that live 90 days; **cert-manager** requests them and renews them automatically, about a month before expiry.

1. Install cert-manager (a pinned version from its release page):

```bash
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.16.2/cert-manager.yaml
kubectl get pods -n cert-manager      # wait for three Running pods
```

2. Describe **who** issues certificates: a `ClusterIssuer`.

```yaml
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: admin@example.com
    privateKeySecretRef: { name: letsencrypt-prod-account }
    solvers:
      - http01:
          ingress: { ingressClassName: traefik }
```

3. Ask for a certificate in the Ingress: an annotation and a `tls` section.

```yaml
metadata:
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  tls:
    - hosts: [example.com, www.example.com]
      secretName: shop-tls
```

cert-manager sees the annotation, creates a `Certificate`, and Let's Encrypt checks control of the domain with an **HTTP-01 challenge**: it fetches a token from `http://example.com/.well-known/acme-challenge/…`, which cert-manager serves through a temporary Ingress. When the check passes, the certificate lands in the Secret `shop-tls` and Traefik serves it.

## When the certificate doesn't come

```bash
kubectl get certificate,certificaterequest,order,challenge -n shop
kubectl describe challenge -n shop
```

The usual causes: the A record doesn't point to the cluster yet, port 80 is closed by a firewall, or the solver's ingress class doesn't match the controller. Let's Encrypt's production server has strict **rate limits**, so test new setups with the staging server (`https://acme-staging-v02.api.letsencrypt.org/directory`) and switch once it works. For wildcard certificates (`*.example.com`) you need the **DNS-01** challenge instead, which writes a TXT record through your DNS provider's API.
