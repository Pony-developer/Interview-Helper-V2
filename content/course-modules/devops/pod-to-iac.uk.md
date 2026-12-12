## Под вручну

Найшвидший спосіб побачити Kubernetes у роботі — одна імперативна команда:

```bash
kubectl create namespace shop
kubectl run hello --image=nginx:1.27 -n shop
kubectl get pods -n shop -o wide     # which node did it land on?
kubectl logs hello -n shop
kubectl delete pod hello -n shop
kubectl get pods -n shop             # gone for good
```

Це працює й добре вчить словника. Але «голий» под не має власника: видаліть його, втратьте вузол — і його більше немає. А ще ніхто не знає, що саме набирали: немає записів, рев'ю, способу відтворити.

## Чому кластер не змінюють руками

**Інфраструктура як код**: бажаний стан записано у файлах, які зберігаються в Git, проходять рев'ю як код і застосовуються інструментом.

| Вручну | Як код |
| --- | --- |
| «Що зараз працює?» → питати колег | прочитати репозиторій |
| Нове середовище: повторити 40 команд | `kubectl apply -f k8s/` |
| Помилка: гадати, що змінилося | `git log`, `git revert` |
| Рев'ю: неможливе | pull request |

Kubernetes створено саме для цього: ви **оголошуєте**, чого хочете, а контролери постійно підганяють дійсність під оголошене. `kubectl apply` ідемпотентний: запустіть ще раз — і нічого не станеться, якщо файл не змінився. `kubectl diff -f k8s/` покаже, що зміниться, ще до застосування.

Імперативні команди теж мають своє місце: роздивитися (`get`, `describe`, `logs`), аварійні ситуації та чернетка: `kubectl create deployment web --image=nginx --dry-run=client -o yaml > web.yaml`.

## Deployment і ReplicaSet: самовідновлення

**Deployment** каже: «тримай запущеними N копій цього поду». Він створює **ReplicaSet**, який рахує поди за мітками й замінює відсутні.

```bash
kubectl apply -f frontend.yaml
kubectl get deploy,rs,pods -n shop
kubectl delete pod -n shop -l app=frontend --wait=false
kubectl get pods -n shop -w        # new pods appear at once
```

Зупиніть воркер — і за кілька хвилин його поди перестворяться на майстрі. Це головна обіцянка Kubernetes, і вона діє лише для подів, у яких є власник.

## YAML у п'яти правилах

1. Відступи — це структура. Лише пробіли, жодних табуляцій; два пробіли на рівень.
2. `ключ: значення` — словник, `- елемент` — елемент списку.
3. Беріть у лапки рядки, схожі на щось інше: `"3000"`, `"yes"`, `"1.10"`, `"on"`. Змінні середовища в ConfigMap мають бути рядками.
4. `---` розділяє кілька об'єктів в одному файлі.
5. Перевіряйте перед застосуванням: `kubectl apply --dry-run=server -f file.yaml` запитує кластер, чи прийняв би він файл.

## Структура тек

Звичний початок:

```text
k8s/
  namespace.yaml
  frontend.yaml      # Deployment + Service
  backend.yaml       # ConfigMap + Secret (from a vault, see later) + Deployment + Service
  ingress.yaml       # Ingress + ClusterIssuer
```

Згодом Kustomize чи Helm додають відмінності між середовищами, а Argo CD сам застосовує теку щоразу, коли змінюється Git (модуль про Helm і GitOps).
