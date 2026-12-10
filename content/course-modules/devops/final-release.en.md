**The final challenge.** You're the only DevOps engineer of a start-up. Prepare its service `orders` for production: everything in one manifest file.

1. **Deployment `orders`**: the image `ghcr.io/acme/orders:2.0.0` (container `app`, port `8080`), label `app: orders`.
2. **No downtime**: rolling update with `maxUnavailable: 0`.
3. **Health**: `livenessProbe` on `/healthz` and `readinessProbe` on `/ready`, port `8080`.
4. **Resources**: requests for CPU and memory, a limit for memory.
5. **Security**: `runAsNonRoot: true` and `allowPrivilegeEscalation: false`; no privileged mode.
6. **Configuration**: all variables come from the ConfigMap `orders-config` (create it with `LOG_LEVEL: info`); `DB_PASSWORD` comes from the Secret `orders-db`, key `password` (it already exists).
7. **Service `orders`**: port `80` → `8080`.
8. **PodDisruptionBudget `orders`**: at least 2 pods available.
9. **HPA `orders`**: from 3 to 10 pods, CPU 70 %. Think about who now owns the number of pods, and whether the Deployment should still set `replicas`.
