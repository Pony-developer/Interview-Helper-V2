**nginx** — вебсервер і **зворотний проксі**: стоїть перед застосунками й приймає за них запити.

```text
 браузер ──HTTPS──► nginx ──HTTP──► застосунок 1
                          ├───────► застосунок 2
                          └───────► застосунок 3
```

Що він бере на себе: TLS, балансування між копіями, кеш і стиснення, статичні файли, обмеження кількості запитів.

> **Прямий проксі** (forward) працює на клієнта (вихід компанії в інтернет). **Зворотний** (reverse) працює на сервер. Часте питання.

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

Без заголовків `X-Forwarded-*` застосунок бачить усі запити так, ніби їх надіслав сам nginx, і не знає, що користувач прийшов через HTTPS.

Завжди перевіряйте перед перезавантаженням: `nginx -t && nginx -s reload`. Reload не обриває з'єднань.

## Алгоритми балансування

| Алгоритм | Як обирає |
| --- | --- |
| **Round robin** (типовий) | по черзі |
| **Least connections** | найменш зайнятого; добре, коли запити різної тривалості |
| **IP hash** | той самий клієнт завжди потрапляє на той самий сервер (*sticky*) |
| **Weighted** | сильніші сервери отримують більше |

Sticky-сесії приховують справжню проблему — стан у пам'яті застосунку. Краще тримати сесії в Redis.

## L4 і L7

- **L4** (транспортний): бачить лише адреси й порти. Дуже швидкий. AWS NLB.
- **L7** (прикладний): розуміє HTTP: розподіляє за шляхом і заголовками, завершує TLS. nginx, AWS ALB, Ingress.

## Перевірки здоров'я

Балансувальник має припинити надсилати запити мертвому серверу. Відкритий nginx робить це пасивно (`max_fails=3 fail_timeout=30s`); хмарні балансувальники активно питають `/health`.

## Чи не є сам балансувальник єдиною точкою відмови?

Є, якщо він один. Тому ставлять два зі спільною адресою (keepalived) або беруть хмарний, який провайдер розносить по зонах.
