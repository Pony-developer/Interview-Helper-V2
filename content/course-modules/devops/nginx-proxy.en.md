Put nginx in front of the shop:

1. The group of servers **`shop_api`** (`upstream`) consists of `10.0.2.11:3000` and `10.0.2.12:3000`, with the **least connections** algorithm.
2. A server on port **80** for `shop.example.com` only redirects to HTTPS with the code **301**, keeping the path.
3. A server on **443** with `ssl` for `shop.example.com`: the certificate `/etc/ssl/shop.crt` and the key `/etc/ssl/shop.key`.
4. `location /api/` passes requests to `shop_api`.
5. It also sets the headers `Host`, `X-Forwarded-For` and `X-Forwarded-Proto`.
6. Responses carry the header `Strict-Transport-Security` (HSTS).
7. Compression is on: `gzip on`.
