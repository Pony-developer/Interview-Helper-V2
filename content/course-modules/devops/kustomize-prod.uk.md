Тека `base` описує магазин для розробки. Напишіть **продакшн-overlay** `overlays/prod/kustomization.yaml`:

1. Це `Kustomization` (`kustomize.config.k8s.io/v1beta1`), що використовує `../../base`.
2. Усе створюється в просторі імен `prod`.
3. Образ `ghcr.io/acme/shop-api` отримує тег `1.5.0`.
4. Deployment `shop-api` має **5** реплік.
5. Згенерований ConfigMap `shop-config` містить `LOG_LEVEL=warn`.
