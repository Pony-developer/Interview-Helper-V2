Поставте nginx перед магазином:

1. Група серверів **`shop_api`** (`upstream`) складається з `10.0.2.11:3000` та `10.0.2.12:3000`, алгоритм — **найменше з'єднань**.
2. Сервер на порту **80** для `shop.example.com` лише перенаправляє на HTTPS із кодом **301**, зберігаючи шлях.
3. Сервер на **443** із `ssl` для `shop.example.com`: сертифікат `/etc/ssl/shop.crt` і ключ `/etc/ssl/shop.key`.
4. `location /api/` передає запити до `shop_api`.
5. Він також задає заголовки `Host`, `X-Forwarded-For` і `X-Forwarded-Proto`.
6. Відповіді мають заголовок `Strict-Transport-Security` (HSTS).
7. Увімкнено стиснення: `gzip on`.
