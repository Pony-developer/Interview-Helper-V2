Поди з'являються й зникають з новими IP. **Service** дає групі подів одне стале ім'я й адресу та розподіляє між ними запити.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: shop-api
spec:
  selector:
    app: shop-api        # надсилати трафік подам із цією міткою
  ports:
    - port: 80           # порт Service
      targetPort: 3000   # порт контейнера
```

Тепер будь-який под у просторі імен відкриває `http://shop-api`. З іншого простору: `http://shop-api.prod` або повністю `shop-api.prod.svc.cluster.local`.

Трафік отримують лише **готові** поди (ті, що пройшли readiness-пробу).

## Типи Service

| Тип | Звідки доступний | Для чого |
| --- | --- | --- |
| **ClusterIP** (типовий) | усередині кластера | майже все |
| **NodePort** | `IP-вузла:30000-32767` | тести, власні сервери |
| **LoadBalancer** | з інтернету, через балансувальник хмари | публічний вхід |
| **ExternalName** | — | DNS-псевдонім зовнішнього хоста |
| Headless (`clusterIP: None`) | усередині | адреса кожного пода, для StatefulSet |

Кожен `LoadBalancer` коштує грошей, тож двадцять сайтів не отримують двадцять балансувальників. Вони ділять один вхід: Ingress.

## Ingress: один вхід для HTTP

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
spec:
  ingressClassName: nginx
  tls:
    - hosts: [shop.example.com]
      secretName: shop-tls
  rules:
    - host: shop.example.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: shop-api
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: shop-web
                port:
                  number: 80
```

Ingress — це лише набір правил. Щоб він запрацював, у кластері потрібен **ingress-контролер** (nginx, Traefik чи хмарний). Сертифікати TLS зазвичай автоматично видає **cert-manager** через Let's Encrypt.

Новіший **Gateway API** поступово замінює Ingress: він відокремлює частину інфраструктурної команди (`Gateway`) від частини застосунку (`HTTPRoute`).

## Шлях запиту

```text
користувач ─► DNS ─► балансувальник хмари ─► ingress-контролер ─► Service ─► готовий под
```

## «Service не працює»

```bash
kubectl get endpointslices -l kubernetes.io/service-name=shop-api
```

Якщо адрес немає: `selector` не збігається з мітками подів або жоден под не готовий. Якщо є — перевірте `targetPort` і чи застосунок слухає `0.0.0.0`.
