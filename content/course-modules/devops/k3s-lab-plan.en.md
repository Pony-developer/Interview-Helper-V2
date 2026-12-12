The earlier modules explained Kubernetes objects one at a time. This module puts them together the way you would on a real project: from two empty rented servers to a frontend and a backend that open on your own domain over HTTPS.

## Why bother building your own cluster

Developers used to be mere *users* of Kubernetes: read logs, restart a pod, ask the platform team for the rest. Today a backend or frontend developer is often expected to deploy their own service, read a manifest in review, and know why a release is stuck. Building a small cluster once, end to end, removes the magic.

## What we will build

```text
            example.com (DNS: A record → 203.0.113.10)
                          │
            ┌─────────────▼──────────────┐
            │  master 203.0.113.10        │   worker 203.0.113.11
            │  k3s server (control plane) │◄──── k3s agent (joined by token)
            │  Traefik ingress controller │
            │  cert-manager               │
            └─────────────┬──────────────┘
                 Ingress: /api → backend Service → backend pods
                          /    → frontend Service → frontend pods
```

## The steps, in order

| Step | Lecture |
| --- | --- |
| Buy a domain, point it at the server | A domain and DNS |
| Install k3s on the master, join the worker, control the cluster from a laptop | Installing k3s |
| Run a pod by hand, then switch to manifests in Git | From a hand-made Pod to infrastructure as code |
| Push images to a registry, deploy the frontend and the backend, pass configuration and secrets | Shipping the app |
| Route the domain to the right Service and get a free certificate | Ingress and HTTPS |
| See what's still missing for production | From a lab cluster to production |

## Why k3s

**k3s** is a certified Kubernetes distribution packed into one binary. It installs with one command, runs on a 2 GB virtual machine and already contains what a small cluster needs: a container runtime, CoreDNS, the Traefik ingress controller, a simple load balancer for `LoadBalancer` Services and local storage. It's production-grade for small and edge clusters; what it trims is flexibility you rarely need with three servers rather than three hundred.

Alternatives: **kind** or **minikube** for a laptop only, **kubeadm** to assemble everything yourself, or a managed cluster in a cloud (EKS, AKS, GKE), where the provider runs the control plane for you.

## What you need

- two Linux VPS (Ubuntu, 2 CPU, 2–4 GB RAM each) with SSH access;
- a domain name;
- `kubectl` on your laptop;
- open ports: `6443` (the Kubernetes API, from your IP and the worker), `80` and `443` (the web), and between the nodes `8472/udp` (the pod network) and `10250` (the kubelet).

Treat the cluster as disposable: you will make mistakes, and it's faster to rebuild from the script and the manifests than to repair by hand. That habit is the whole point of the later lectures.
