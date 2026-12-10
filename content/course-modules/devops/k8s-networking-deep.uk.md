«Як пакет потрапляє до пода?» — питання, що відрізняє того, хто користувався Kubernetes, від того, хто його розуміє.

## Чотири правила

1. Кожен под має власний IP.
2. Поди бачать один одного без NAT, на будь-якому вузлі.
3. **Service** дає групі подів сталий віртуальний IP.
4. Трафік ззовні заходить через Ingress, Gateway або LoadBalancer.

Перші два забезпечує **CNI-плагін**: Cilium, Calico або хмарний (AWS VPC CNI, Azure CNI).

## Service — це не процес

IP сервісу не належить жодній машині: програми, яка його слухає, немає. `kube-proxy` на **кожному вузлі** пише правила (iptables, IPVS чи nftables): «пакет на 10.96.0.20:80 → заміни адресу на один із готових подів». Cilium робить те саме через eBPF, без kube-proxy.

Наслідок, на якому обпікаються: балансування йде за **з'єднаннями**, а не за запитами. З gRPC чи HTTP/2 одне довге з'єднання прилипає до одного пода, а решта байдикує. Ліки: headless Service із балансуванням на боці клієнта або service mesh.

## DNS

Усередині кластера відповідає CoreDNS:

```text
 shop-api                          → у тому самому просторі імен
 shop-api.prod                     → у просторі prod
 shop-api.prod.svc.cluster.local   → повне ім'я
```

Налаштування `ndots:5` змушує шукати `api.stripe.com` спершу як `api.stripe.com.prod.svc.cluster.local` і так далі: кілька зайвих запитів. За великого зовнішнього трафіку пишіть ім'я з крапкою в кінці (`api.stripe.com.`) або зменште `ndots`.

## Gateway API замість Ingress

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: shop
spec:
  parentRefs:
    - name: public-gateway          # належить платформній команді
  hostnames: [shop.example.com]
  rules:
    - matches:
        - path: { type: PathPrefix, value: /api }
      backendRefs:
        - { name: shop-api,     port: 80, weight: 90 }
        - { name: shop-api-new, port: 80, weight: 10 }   # canary 10 %
```

Те, для чого Ingress потребував анотацій виробника (ваги, заголовки, перенаправлення), тут є в стандарті. Ролі розділено: платформна команда володіє `Gateway`, команда застосунку — своїм `HTTPRoute`.

## Service mesh

**Mesh** (Istio, Linkerd, Cilium) додає проксі між сервісами, і без зміни коду ви отримуєте: mTLS між усіма сервісами, повтори й таймаути, canary за відсотками, карту «хто кого викликає».

Ціна: більше пам'яті й затримки та ще одна складна система. «У нас три сервіси, чи потрібен Istio?» Ні. За п'ятдесяти сервісів, суворих вимог безпеки й платформної команди — можливо.

## Діагностика мережі крок за кроком

```bash
kubectl run tmp --rm -it --image=nicolaka/netshoot -- bash
  nslookup shop-api                 # 1. чи знаходиться ім'я?
  curl -v http://shop-api           # 2. чи відповідає Service?
  curl -v http://10.244.1.7:3000    # 3. чи відповідає под напряму?
```

- Не працює 1 → DNS (або NetworkPolicy забороняє порт 53).
- Не працює 2, працює 3 → Service: селектор, `targetPort`, readiness.
- Не працює 3 → застосунок або NetworkPolicy.
