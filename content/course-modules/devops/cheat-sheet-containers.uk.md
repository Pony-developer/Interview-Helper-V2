Усе потрібне під рукою. Роздрукуйте або тримайте вкладку відкритою на роботі.

## Docker

```bash
docker run -d --name web -p 8080:80 nginx:1.27   # запустити
docker ps -a                                     # список, разом із зупиненими
docker logs -f --tail 100 web                    # лог
docker exec -it web sh                           # всередину
docker inspect web | less                        # усе про нього
docker cp web:/etc/nginx/nginx.conf .            # дістати файл
docker stats                                     # CPU й пам'ять наживо
docker rm -f web                                 # видалити

docker build -t app:1.0 .                        # зібрати
docker history app:1.0                           # шари й розміри
docker tag app:1.0 ghcr.io/acme/app:1.0
docker push ghcr.io/acme/app:1.0
docker run --rm -it --entrypoint sh app:1.0      # зазирнути в образ

docker system df                                 # що займає місце
docker system prune -f                           # прибрати (крім томів)
```

## Docker Compose

```bash
docker compose up -d --build
docker compose logs -f api
docker compose exec db psql -U postgres
docker compose ps
docker compose config           # перевірити файл, побачити підсумок
docker compose down             # з -v видаляє й ДАНІ
```

## kubectl: дивимося

```bash
kubectl config get-contexts                       # у якому я кластері?
kubectl get pods -A -o wide
kubectl get pods -l app=shop -w                   # стежити за змінами
kubectl describe pod POD                          # події внизу
kubectl logs POD -c CONTAINER --previous
kubectl logs -l app=shop --tail=50 --prefix       # кілька подів одразу
kubectl get events --sort-by=.lastTimestamp
kubectl top pods --sort-by=memory
kubectl explain deployment.spec.strategy          # документація просто тут
kubectl get deploy shop -o yaml
```

## kubectl: робимо

```bash
kubectl apply -f k8s/ --dry-run=server            # чи прийме кластер?
kubectl diff -f k8s/
kubectl apply -f k8s/
kubectl rollout status deploy/shop
kubectl rollout undo deploy/shop
kubectl rollout restart deploy/shop
kubectl scale deploy/shop --replicas=5
kubectl exec -it POD -- sh
kubectl port-forward svc/shop 8080:80
kubectl debug -it POD --image=busybox
kubectl run tmp --rm -it --image=nicolaka/netshoot -- bash
kubectl auth can-i create deployments -n prod
```

Швидка чернетка маніфесту:

```bash
kubectl create deployment shop --image=nginx --dry-run=client -o yaml > deploy.yaml
kubectl create cronjob report --image=busybox --schedule="0 3 * * *" --dry-run=client -o yaml -- echo hi
```

## Helm

```bash
helm upgrade --install shop ./chart -n prod -f prod.yaml --atomic
helm template ./chart -f prod.yaml               # лише показати YAML
helm list -A
helm history shop -n prod
helm rollback shop 3 -n prod
helm get values shop -n prod
```

## Коди завершення

| | |
| --- | --- |
| 0 | завершився сам |
| 1 | помилка застосунку |
| 125 / 126 / 127 | docker / не виконати / не знайдено |
| 137 | вбито; зазвичай бракує пам'яті |
| 139 | segmentation fault |
| 143 | ввічливо зупинено (SIGTERM) |
