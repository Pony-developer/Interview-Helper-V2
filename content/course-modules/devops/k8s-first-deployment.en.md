Write a Deployment for the shop's API.

1. `apiVersion: apps/v1`, kind `Deployment`, name `shop-api`.
2. **3 replicas**.
3. Pods have the label `app: shop-api`, and the selector matches it.
4. One container named `api` with the image `ghcr.io/acme/shop-api:1.4.2`.
5. The container listens on port `3000`.
6. The environment variable `LOG_LEVEL` has the value `info`.
