A colleague deployed the backend in a hurry: one replica, the `latest` tag, and the database password written straight into the Deployment. Turn `backend.yaml` into something you'd let into production. Keep everything in the namespace `shop`, in one file with `---` between the objects.

1. **ConfigMap** `backend-config` with `PORT: "3000"` (a string) and `CORS_ORIGIN: https://example.com`.
2. **Secret** `backend-secrets` with `DB_PASSWORD` under `stringData`. The value is a placeholder: the real one is set in the cluster, never in Git.
3. **Deployment** `backend`:
   - at least `2` replicas;
   - the image `ghcr.io/acme/backend` with a fixed version such as `1.3.0`;
   - the private image pulled with the secret `ghcr-pull`;
   - both the ConfigMap and the Secret passed with `envFrom`, and no `DB_PASSWORD` in `env` any more;
   - container port `3000` and a readiness probe `GET /health` on port `3000`.
4. **Service** `backend` that sends port `80` to the pods' port `3000`.
