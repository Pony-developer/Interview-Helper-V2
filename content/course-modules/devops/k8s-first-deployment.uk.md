Напишіть Deployment для API магазину.

1. `apiVersion: apps/v1`, kind `Deployment`, ім'я `shop-api`.
2. **3 репліки**.
3. Поди мають мітку `app: shop-api`, і селектор їй відповідає.
4. Один контейнер на ім'я `api` з образом `ghcr.io/acme/shop-api:1.4.2`.
5. Контейнер слухає порт `3000`.
6. Змінна середовища `LOG_LEVEL` має значення `info`.
