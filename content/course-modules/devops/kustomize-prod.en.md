The folder `base` describes the shop for development. Write the **production overlay** `overlays/prod/kustomization.yaml`:

1. It's a `Kustomization` (`kustomize.config.k8s.io/v1beta1`) that uses `../../base`.
2. Everything is created in the namespace `prod`.
3. The image `ghcr.io/acme/shop-api` gets the tag `1.5.0`.
4. The Deployment `shop-api` runs **5** replicas.
5. A generated ConfigMap `shop-config` contains `LOG_LEVEL=warn`.
