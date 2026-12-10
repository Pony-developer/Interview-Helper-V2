Працюють Deployment `shop-api` (поди з міткою `app: shop-api`, порт 3000) і `shop-web` (поди з міткою `app: shop-web`, порт 80). Зробіть їх доступними. Напишіть **три документи**, розділені `---`:

1. Service `shop-api`: порт `80` веде на порт контейнера `3000`, для подів `app: shop-api`.
2. Service `shop-web`: порт `80` веде на `80`, для подів `app: shop-web`.
3. Ingress `shop` (`networking.k8s.io/v1`, клас `nginx`) для хоста `shop.example.com`:
   - шлях `/api` (Prefix) веде до сервісу `shop-api`, порт 80;
   - шлях `/` (Prefix) веде до сервісу `shop-web`, порт 80;
   - HTTPS із сертифікатом із секрету `shop-tls`.

Обидва Service внутрішні: не робіть їх `LoadBalancer` чи `NodePort`.
