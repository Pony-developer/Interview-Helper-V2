The Deployments `shop-api` (pods labelled `app: shop-api`, port 3000) and `shop-web` (pods labelled `app: shop-web`, port 80) are running. Make them reachable. Write **three documents** separated by `---`:

1. A Service `shop-api`: port `80` leads to container port `3000`, for pods `app: shop-api`.
2. A Service `shop-web`: port `80` leads to `80`, for pods `app: shop-web`.
3. An Ingress `shop` (`networking.k8s.io/v1`, class `nginx`) for the host `shop.example.com`:
   - path `/api` (Prefix) goes to the service `shop-api`, port 80;
   - path `/` (Prefix) goes to the service `shop-web`, port 80;
   - HTTPS with the certificate from the secret `shop-tls`.

Both Services are internal: don't make them `LoadBalancer` or `NodePort`.
