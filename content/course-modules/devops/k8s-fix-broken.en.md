A colleague wrote these manifests in a hurry and went on holiday. `kubectl apply` succeeds, but the shop doesn't work. `kubectl` shows:

```text
NAME                      READY   STATUS             RESTARTS
catalog-6f9d-2xk          0/1     ImagePullBackOff   0
catalog-6f9d-8pq          0/1     ImagePullBackOff   0

$ kubectl get endpointslices -l kubernetes.io/service-name=catalog
NAME            ENDPOINTS
catalog-x7k2m   <unset>
```

Find **all six mistakes** and correct them:

1. The image name has a typo: the right one is `ghcr.io/acme/catalog:3.2.0`.
2. The application listens on port **8080**, but the readiness probe asks another.
3. The memory limit is `64m`. That's not megabytes! It should be `64Mi`, and as the application needs about 100 MiB, set **`256Mi`**.
4. The Service's selector doesn't match the pods.
5. The Service's `targetPort` is wrong.
6. The variable `DB_HOST` points at `localhost`; the database is the service `catalog-db`.

Change only what is wrong.
