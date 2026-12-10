Колега нашвидку написав ці маніфести й поїхав у відпустку. `kubectl apply` проходить, але магазин не працює. `kubectl` показує:

```text
NAME                      READY   STATUS             RESTARTS
catalog-6f9d-2xk          0/1     ImagePullBackOff   0
catalog-6f9d-8pq          0/1     ImagePullBackOff   0

$ kubectl get endpointslices -l kubernetes.io/service-name=catalog
NAME            ENDPOINTS
catalog-x7k2m   <unset>
```

Знайдіть і виправте **всі шість помилок**:

1. В імені образу одрук: правильне — `ghcr.io/acme/catalog:3.2.0`.
2. Застосунок слухає порт **8080**, а readiness-проба питає інший.
3. Ліміт пам'яті — `64m`. Це не мегабайти! Мало бути `64Mi`, а оскільки застосунку треба близько 100 МіБ, задайте **`256Mi`**.
4. Селектор Service не збігається з подами.
5. У Service неправильний `targetPort`.
6. Змінна `DB_HOST` вказує на `localhost`; база — це сервіс `catalog-db`.

Змінюйте лише те, що неправильно.
