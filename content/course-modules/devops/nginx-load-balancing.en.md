**nginx** is a web server and **reverse proxy**: it stands before the applications and takes requests for them.

```text
 browser ──HTTPS──► nginx ──HTTP──► app 1
                          ├───────► app 2
                          └───────► app 3
```

What it takes over: TLS, balancing between copies, caching and compression, static files, limits on the number of requests.

> A **forward proxy** works for the client (a company's way out to the internet). A **reverse proxy** works for the server. A frequent question.

```nginx
upstream api {
    least_conn;
    server 10.0.2.11:3000;
    server 10.0.2.12:3000;
}

server {
    listen 80;
    server_name shop.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name shop.example.com;

    ssl_certificate     /etc/ssl/shop.crt;
    ssl_certificate_key /etc/ssl/shop.key;

    location / {
        root /var/www/shop;
        try_files $uri /index.html;
    }

    location /api/ {
        proxy_pass http://api;
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 30s;
    }
}
```

Without the `X-Forwarded-*` headers the application sees every request as coming from nginx itself and doesn't know the user came over HTTPS.

Always check before reloading: `nginx -t && nginx -s reload`. A reload drops no connections.

## Balancing algorithms

| Algorithm | How it chooses |
| --- | --- |
| **Round robin** (default) | in turn |
| **Least connections** | whoever is least busy; good when requests differ in length |
| **IP hash** | the same client always gets the same server (*sticky*) |
| **Weighted** | stronger servers get more |

Sticky sessions hide the real problem, state in the app's memory. Better to keep sessions in Redis.

## L4 and L7

- **L4** (transport): sees only addresses and ports. Very fast. AWS NLB.
- **L7** (application): understands HTTP: routes by path and header, terminates TLS. nginx, AWS ALB, Ingress.

## Health checks

A balancer must stop sending requests to a dead server. Open-source nginx does it passively (`max_fails=3 fail_timeout=30s`); cloud balancers actively ask `/health`.

## Is the balancer itself a single point of failure?

Yes, if there's one. That's why there are two with a shared address (keepalived), or a cloud one which the provider spreads over zones.
