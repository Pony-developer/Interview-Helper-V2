Everything you need at your fingertips. Print it, or keep the tab open at work.

## Docker

```bash
docker run -d --name web -p 8080:80 nginx:1.27   # start
docker ps -a                                     # list, stopped ones too
docker logs -f --tail 100 web                    # log
docker exec -it web sh                           # inside
docker inspect web | less                        # everything about it
docker cp web:/etc/nginx/nginx.conf .            # copy a file out
docker stats                                     # CPU and memory, live
docker rm -f web                                 # remove

docker build -t app:1.0 .                        # build
docker history app:1.0                           # layers and sizes
docker tag app:1.0 ghcr.io/acme/app:1.0
docker push ghcr.io/acme/app:1.0
docker run --rm -it --entrypoint sh app:1.0      # look into an image

docker system df                                 # what takes space
docker system prune -f                           # clean up (not volumes)
```

## Docker Compose

```bash
docker compose up -d --build
docker compose logs -f api
docker compose exec db psql -U postgres
docker compose ps
docker compose config           # check the file, see the final result
docker compose down             # add -v to delete the DATA too
```

## kubectl: looking

```bash
kubectl config get-contexts                       # which cluster am I in?
kubectl get pods -A -o wide
kubectl get pods -l app=shop -w                   # watch changes
kubectl describe pod POD                          # events are at the bottom
kubectl logs POD -c CONTAINER --previous
kubectl logs -l app=shop --tail=50 --prefix       # several pods at once
kubectl get events --sort-by=.lastTimestamp
kubectl top pods --sort-by=memory
kubectl explain deployment.spec.strategy          # documentation right here
kubectl get deploy shop -o yaml
```

## kubectl: doing

```bash
kubectl apply -f k8s/ --dry-run=server            # would it be accepted?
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

Quick creation of a manifest's draft:

```bash
kubectl create deployment shop --image=nginx --dry-run=client -o yaml > deploy.yaml
kubectl create cronjob report --image=busybox --schedule="0 3 * * *" --dry-run=client -o yaml -- echo hi
```

## Helm

```bash
helm upgrade --install shop ./chart -n prod -f prod.yaml --atomic
helm template ./chart -f prod.yaml               # only show the YAML
helm list -A
helm history shop -n prod
helm rollback shop 3 -n prod
helm get values shop -n prod
```

## Exit codes

| | |
| --- | --- |
| 0 | finished by itself |
| 1 | application error |
| 125 / 126 / 127 | docker / can't execute / not found |
| 137 | killed; usually out of memory |
| 139 | segmentation fault |
| 143 | stopped politely (SIGTERM) |
