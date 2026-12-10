Більша частина роботи з Kubernetes — з'ясувати, чому щось не працює. Порядок питань завжди однаковий.

## Чотири команди

```bash
kubectl get pods                   # у якому стані?
kubectl describe pod <pod>         # чому? Читайте EVENTS унизу
kubectl logs <pod> [-c container]  # що сказав застосунок?
kubectl logs <pod> --previous      # …перед тим як упасти
```

Далі, за потреби:

```bash
kubectl exec -it <pod> -- sh                  # зайти всередину
kubectl port-forward svc/shop-api 8080:80     # відкрити на localhost
kubectl get events --sort-by=.lastTimestamp
kubectl debug -it <pod> --image=busybox       # додати контейнер для діагностики
kubectl top pods                              # процесор і пам'ять
```

## Стани та їхні причини

| Стан | Що означає | Де шукати |
| --- | --- | --- |
| `Pending` | жоден вузол не може взяти под | `describe`: бракує CPU/пам'яті, taints, том не під'єднано |
| `ImagePullBackOff` | не вдається завантажити образ | одрук в імені чи тегу, немає доступу до реєстру (`imagePullSecrets`) |
| `CrashLoopBackOff` | запускається й знову падає | `logs --previous`: бракує змінної, немає бази; надто сувора liveness-проба |
| `CreateContainerConfigError` | погана конфігурація | немає ConfigMap або Secret |
| `OOMKilled` (код 137) | перевищив ліміт пам'яті | підняти ліміт або виправити витік |
| `Running`, але `0/1` ready | не проходить readiness-проба | шлях і порт проби, залежності |
| `Terminating` вічно | не може завершитися | finalizers, мертвий вузол |

`BackOff` означає, що Kubernetes чекає дедалі довше перед новою спробою: 10 с, 20 с, 40 с, до 5 хвилин.

## Розібраний приклад

«Сайт повертає 503».

1. `kubectl get pods` → `shop-api-… 0/1 Running`. Отже, поди не готові.
2. `kubectl describe pod` → `Readiness probe failed: HTTP 500`.
3. `kubectl logs` → `connection refused: db:5432`.
4. `kubectl get endpointslices -l kubernetes.io/service-name=db` → порожньо: за Service бази немає подів.
5. `kubectl get pods -l app=db` → `Pending`; `describe` → `unbound PersistentVolumeClaim`.

Причина — диск, а симптомом був 503. Рухайтеся від користувача всередину й не вгадуйте.

## Щоденні команди

```bash
kubectl apply -f k8s/                  # створити чи оновити з файлів
kubectl diff -f k8s/                   # що зміниться?
kubectl get all -n prod
kubectl scale deploy/shop-api --replicas=5
kubectl rollout restart deploy/shop-api
kubectl config use-context prod        # обережно: на якому я кластері?
```

Не лагодьте продакшн через `kubectl edit`: цієї зміни немає в жодному репозиторії, і вона зникне з наступним розгортанням.
