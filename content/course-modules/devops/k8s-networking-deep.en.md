"How does a packet get to a pod?" is a question that separates someone who has used Kubernetes from someone who understands it.

## The four rules

1. Every pod has its own IP.
2. Pods reach each other without NAT, on any node.
3. A **Service** gives a group of pods a stable virtual IP.
4. Traffic from outside comes in through Ingress, Gateway or a LoadBalancer.

The first two are provided by a **CNI plugin**: Cilium, Calico, or the cloud's own (AWS VPC CNI, Azure CNI).

## A Service is not a process

The IP of a Service belongs to no machine: you can't find a program that listens on it. `kube-proxy` writes rules (iptables, IPVS or nftables) on **every node**: "a packet for 10.96.0.20:80 → replace the address with one of the ready pods". Cilium does the same with eBPF, without kube-proxy.

A consequence people get burnt by: balancing is per **connection**, not per request. With gRPC or HTTP/2 one long-lived connection sticks to one pod, and the other pods sit idle. Cures: a headless Service with client-side balancing, or a service mesh.

## DNS

CoreDNS answers inside the cluster:

```text
 shop-api                          → in the same namespace
 shop-api.prod                     → in namespace prod
 shop-api.prod.svc.cluster.local   → full name
```

The setting `ndots:5` makes `api.stripe.com` first be looked up as `api.stripe.com.prod.svc.cluster.local` and so on: several useless queries. With heavy external traffic, write the name with a dot at the end (`api.stripe.com.`) or lower `ndots`.

## Gateway API instead of Ingress

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: shop
spec:
  parentRefs:
    - name: public-gateway          # owned by the platform team
  hostnames: [shop.example.com]
  rules:
    - matches:
        - path: { type: PathPrefix, value: /api }
      backendRefs:
        - { name: shop-api,     port: 80, weight: 90 }
        - { name: shop-api-new, port: 80, weight: 10 }   # canary 10 %
```

What Ingress needed vendor annotations for (weights, headers, redirects) is in the standard here. Roles are separated: the platform team owns the `Gateway`, the application team owns its `HTTPRoute`.

## Service mesh

A **mesh** (Istio, Linkerd, Cilium) adds a proxy between services, and without changing code you get: mTLS between all services, retries and timeouts, canary by percentage, a map of who calls whom.

The price: more memory and delay, and one more complex system. "We have three services, do we need Istio?" No. With fifty services, strict security requirements and a platform team, perhaps.

## Debugging the network step by step

```bash
kubectl run tmp --rm -it --image=nicolaka/netshoot -- bash
  nslookup shop-api                 # 1. is the name resolved?
  curl -v http://shop-api           # 2. does the Service answer?
  curl -v http://10.244.1.7:3000    # 3. does the pod answer directly?
```

- 1 fails → DNS (or a NetworkPolicy forbids port 53).
- 2 fails, 3 works → the Service: selector, `targetPort`, readiness.
- 3 fails → the application or a NetworkPolicy.
