## Контролер Ingress уже є

k3s постачається з **Traefik** як контролером Ingress: це под, що слухає порти 80 і 443 вузла й пересилає кожен запит до Service. Відкрийте `http://example.com` ще до будь-яких правил — і отримаєте `404 page not found`. Це добра новина: DNS працює, запит дістався кластера, просто в Traefik ще немає правила для цього хоста. Інші кластери вживають ingress-nginx, HAProxy чи хмарний контролер; сам об'єкт Ingress той самий.

## Правила: за хостом і за шляхом

Один домен може обслуговувати обидві частини застосунку:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
  namespace: shop
spec:
  ingressClassName: traefik
  rules:
    - host: example.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend: { service: { name: backend, port: { number: 80 } } }
          - path: /
            pathType: Prefix
            backend: { service: { name: frontend, port: { number: 80 } } }
```

Перемагає найдовший збіжний префікс, тож `/api/orders` іде до бекенду, а все інше — до фронтенду. Інший поширений варіант — окремий хост для API, `api.example.com`. Маршрутизація за шляхом зберігає одне джерело (origin), тож браузеру не потрібен CORS; окремі хости легше масштабувати й кешувати незалежно.

`pathType: Prefix` порівнює цілі сегменти шляху: `/api` збігається з `/api/users`, але не з `/apiary`.

## Балансування й самовідновлення наживо

Масштабуйте фронтенд до трьох реплік і оновлюйте сторінку із заголовком, що показує ім'я поду: запити ходять по колу між подами. Видаліть под чи зупиніть вузол — сайт і далі відповідає, поки Deployment замінює втрачене. Service надсилає трафік лише подам, що проходять пробу готовності.

## HTTPS: Let's Encrypt і cert-manager

Браузери позначають звичайний HTTP як «незахищений», а багато API його відхиляють. **Let's Encrypt** видає безкоштовні сертифікати, що живуть 90 днів; **cert-manager** запитує їх і автоматично поновлює приблизно за місяць до завершення строку.

1. Установіть cert-manager (зафіксовану версію зі сторінки релізів):

```bash
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.16.2/cert-manager.yaml
kubectl get pods -n cert-manager      # wait for three Running pods
```

2. Опишіть, **хто** видає сертифікати: `ClusterIssuer`.

```yaml
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: admin@example.com
    privateKeySecretRef: { name: letsencrypt-prod-account }
    solvers:
      - http01:
          ingress: { ingressClassName: traefik }
```

3. Попросіть сертифікат в Ingress: анотація та розділ `tls`.

```yaml
metadata:
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  tls:
    - hosts: [example.com, www.example.com]
      secretName: shop-tls
```

cert-manager бачить анотацію, створює `Certificate`, а Let's Encrypt перевіряє контроль над доменом через **виклик HTTP-01**: забирає токен з `http://example.com/.well-known/acme-challenge/…`, який cert-manager віддає через тимчасовий Ingress. Коли перевірку пройдено, сертифікат потрапляє в Secret `shop-tls`, і Traefik його використовує.

## Коли сертифікат не приходить

```bash
kubectl get certificate,certificaterequest,order,challenge -n shop
kubectl describe challenge -n shop
```

Звичні причини: A-запис ще не вказує на кластер, порт 80 закрито фаєрволом або клас Ingress у розв'язувачі не збігається з контролером. Робочий сервер Let's Encrypt має суворі **обмеження частоти**, тож нові налаштування перевіряйте з тестовим сервером (`https://acme-staging-v02.api.letsencrypt.org/directory`) і перемикайтеся, коли все запрацює. Для wildcard-сертифікатів (`*.example.com`) потрібен виклик **DNS-01**, який записує TXT-запис через API вашого DNS-постачальника.
